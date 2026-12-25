package scan

import (
	"github.com/yumenaka/comigo/model"
	"github.com/yumenaka/comigo/tools/vfs"
)

// scanFileGetBook 复用遍历所得的指纹，只有读取资源时才区分本地和远程。
func scanFileGetBook(fs vfs.FileSystem, file model.PageInfo, root string, depth int, ids *model.BookIDIndex) (*model.Book, error) {
	b, err := ids.NewBook(file.Path, file.ModTime, file.Size, root, depth, model.GetBookTypeByFilename(file.Path))
	if err != nil {
		return nil, err
	}
	if fs.IsRemote() {
		b.IsRemote = true
		b.RemoteURL = root
	}
	switch b.Type {
	case model.TypePDF:
		local := file.Path
		if b.IsRemote {
			local, err = downloadToCache(fs, file.Path, b.BookID)
			if err != nil {
				return nil, err
			}
		}
		err = handlePdfFiles(local, b)
	case model.TypeVideo, model.TypeAudio, model.TypeHTML:
		handleMediaFiles(b)
	case model.TypeUnknownFile:
		handleOtherFiles(b)
	default:
		err = scanArchive(fs, b)
	}
	if err != nil {
		return nil, err
	}
	b.SortPages("default")
	b.Cover = b.ResolveCover()
	return b, nil
}
