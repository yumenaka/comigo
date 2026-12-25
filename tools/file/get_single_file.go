package file

import (
	"context"
	"os"
	"time"

	"github.com/yumenaka/comigo/tools/archivebook"
)

// GetSingleFile 本地和远程读取共用解包逻辑，当前文件流只在本次读取内有效。
func GetSingleFile(filePath, nameInArchive, textEncoding string) ([]byte, error) {
	f, err := os.Open(filePath)
	if err != nil {
		return nil, err
	}
	defer f.Close()
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	return archivebook.ReadPage(ctx, filePath, f, nameInArchive, archivebook.Options{TextEncoding: textEncoding})
}
