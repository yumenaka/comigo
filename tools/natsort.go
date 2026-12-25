package tools

import "strings"

// naturalPart 按原来的数字与非数字边界切片，不分配正则匹配结果。
func naturalPart(s string) (part, rest string, numeric bool) {
	numeric = s[0] >= '0' && s[0] <= '9'
	i := 1
	for i < len(s) && (s[i] >= '0' && s[i] <= '9') == numeric {
		i++
	}
	return s[:i], s[i:], numeric
}

// Compare 数字先比有效位数再比字面值，不会整数溢出。等值交给稳定排序。
func Compare(a, b string) bool {
	for len(a) > 0 && len(b) > 0 {
		x, xs, xn := naturalPart(a)
		y, ys, yn := naturalPart(b)
		if xn && yn {
			x, y = strings.TrimLeft(x, "0"), strings.TrimLeft(y, "0")
			if len(x) != len(y) {
				return len(x) < len(y)
			}
		}
		if x != y {
			return x < y
		}
		a, b = xs, ys
	}
	return len(a) < len(b)
}
