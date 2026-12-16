//go:build !android && !ios && !js

package tailcat_plugin

import (
	"crypto/hmac"
	"crypto/sha256"
	"errors"
	"os"
	"path/filepath"
	"time"

	"github.com/tailscale/tailcat"
	"github.com/yumenaka/comigo/config"
	"go4.org/mem"
	"golang.org/x/crypto/argon2"
	"golang.org/x/crypto/curve25519"
	"tailscale.com/tailcfg"
	"tailscale.com/types/key"
)

// identity 为每个配置独立保存节点私钥，不通过配置接口传输。
func identity() (key.NodePrivate, error) {
	var k key.NodePrivate
	dir, err := config.GetConfigDir()
	if err != nil {
		return k, err
	}
	name := config.PlatformConfigFilename()
	if file := config.GetCfg().ConfigFile; file != "" {
		name = filepath.Base(file)
	}
	file := filepath.Join(dir, name+".tailcat.key")
	raw, err := os.ReadFile(file)
	if errors.Is(err, os.ErrNotExist) {
		k = key.NewNode()
		raw, err = k.MarshalText()
		if err == nil {
			err = os.WriteFile(file, raw, 0600)
		}
	} else if err == nil {
		err = k.UnmarshalText(raw)
	}
	return k, err
}

// derive 按用途分离发现、阅读和每条出站隧道的密钥。
func derive(secret []byte, label string) [32]byte {
	h := hmac.New(sha256.New, secret)
	h.Write([]byte(label))
	return [32]byte(h.Sum(nil))
}

// private 将派生值转换为标准 X25519 私钥。
func private(raw [32]byte) key.NodePrivate {
	raw[0] &= 248
	raw[31] = raw[31]&127 | 64
	return key.NodePrivateFromRaw32(mem.B(raw[:]))
}

// endpoint 按服务身份派生预共享密钥，地址只在加密隧道内传递。
func endpoint(k key.NodePrivate, group []byte, region int) tailcat.ConnInfo {
	return tailcat.ConnInfo{ServerPublic: tailcat.NodePublic{NodePublic: k.Public()}, ServerDiscoPublic: tailcat.DiscoPublicForNode(k), RegionID: tailcfg.DERPRegionID(region), PresharedKey: tailcat.PresharedKey(derive(group, "psk/"+k.Public().UntypedHexString()))}
}

// newNode 组内约定一个发现入口。各端的阅读服务保留独立身份和中继区。
func newNode(k key.NodePrivate, c *config.Config) *node {
	group := argon2.IDKey([]byte(c.TailcatKey), []byte("comigo/discovery/v1"), 3, 64*1024, 4, 32)
	n := &node{identity: k, groupKey: c.TailcatKey, group: group, peers: map[int]*peer{}, done: make(chan struct{}), seen: map[string]time.Time{}}
	n.discoveryKey = private(derive(group, "leader"))
	n.discovery = endpoint(n.discoveryKey, group, 304)
	// 每次启动换阅读地址，让对端立即重建隧道；设备 ID 和映射端口保持不变。
	n.server.Key = key.NewNode()
	info := endpoint(n.server.Key, group, c.TailcatRegion)
	n.server.RegionID = info.RegionID
	n.server.PresharedKey = info.PresharedKey
	n.server.AllowClient = func(id key.NodePublic) bool { _, ok := n.allowed.Load(id); return ok }
	n.self = member{ID: k.Public().UntypedHexString(), Name: c.GetDeviceName(), Base: c.GetBasePath(), Address: info.Addr(), Admin: c.TailcatAdmin}
	n.list.Blocked = append([]string(nil), c.TailcatBlocked...)
	n.state = "tailcat_starting"
	return n
}

// pair 用双方身份协商每个方向的客户端密钥，避免多条 DERP 会话争用同一身份。
func (n *node) pair(id string) (out key.NodePrivate, in key.NodePublic, err error) {
	pub, err := key.ParseNodePublicUntyped(mem.S(id))
	if err != nil {
		return out, in, err
	}
	a, b := n.identity.Raw32(), pub.Raw32()
	secret, err := curve25519.X25519(a[:], b[:])
	if err != nil {
		return out, in, err
	}
	return private(derive(secret, n.self.ID)), private(derive(secret, id)).Public(), nil
}
