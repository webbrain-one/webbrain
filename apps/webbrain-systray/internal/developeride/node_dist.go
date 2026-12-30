package developeride

import (
	"context"
	"os"
	"path/filepath"
	"runtime"
	"strings"

	"github.com/esokullu/webbrain-systray/internal/download"
)

const nodeRelease = "v24.24.0"

type nodeDist struct {
	platform            string
	bytes               int64
	archiveSHA, nodeSHA string
}

// https://nodejs.org/dist/v24.24.0/SHASUMS256.txt. The second digest
// for each platform pins the actual executable when reusing an install.
func nodeDistribution(platform string) nodeDist {
	return map[string]nodeDist{
		"darwin/amd64":  {"darwin-x64", 54598457, "584e8ea7a28ae61bd74d550c23883026b6febf7c0def35588a0ff62128875272", "2e7ddcf69ddc3c213d7bf1e9d01cfa979e8b2d55473968f74c3f2f8d7de987b1"},
		"darwin/arm64":  {"darwin-arm64", 53188409, "a729e07b7a04780eaf657544ab0a6d6c25a64a06f835cbc4caf50d9fe4126e14", "83f766c7d54f39f0f8f99bf6ae4364c1db505399c2fb270155d3d975d2789c37"},
		"linux/amd64":   {"linux-x64", 58536341, "dde10a3a9dc4b3a942ecd0aef322dd9ed3ad869eebe7988cfba8101efd6ea937", "33a44002e9325102d5c6b62ded489d780fa5de598991538bc3c83187718ce48f"},
		"linux/arm64":   {"linux-arm64", 58151492, "b6f6681e3560e4d61ffbcd6686e25640624276f4b6b28015647bbeee0fb9a5a8", "b8f5804352b9aa4f85b08680b5f0f9d98b3fa1f8962ba6666b81bc9d4e1bc04d"},
		"windows/amd64": {"win-x64", 37858374, "97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc", "48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e"},
		"windows/arm64": {"win-arm64", 33985219, "e182bd1026a6811c5ef22d8380dcc0bbb78006f752ee911f830f9b418e0da22f", "d195496fd982b3eb399836039a4e94a110c887aa500d33ac3e4c0a4f347de096"},
	}[platform]
}

func (d nodeDist) name() string { return "node-" + nodeRelease + "-" + d.platform }

func (d nodeDist) files() (ext, node, npm, npmSHA string) {
	if strings.HasPrefix(d.platform, "win-") {
		return ".zip", "node.exe", "node_modules/npm/bin/npm-cli.js", "3ce7cba6f5128dd5f54c98b6a5036b0f850496878cc2e21044b675fe3c594e3e"
	}
	return ".tar.gz", "bin/node", "lib/node_modules/npm/bin/npm-cli.js", "8e5f6f3429f8cdbe693cdc29904e9d5a7b127a494bd15c804bd54c7403bfcbe7"
}

func (d nodeDist) keep(rel string) bool {
	if rel == "LICENSE" {
		return true
	}
	if strings.HasPrefix(d.platform, "win-") {
		return rel == "node.exe" || rel == "npm.cmd" || rel == "npx.cmd" || strings.HasPrefix(rel, "node_modules/npm/")
	}
	return rel == "bin/node" || rel == "bin/npm" || rel == "bin/npx" || strings.HasPrefix(rel, "lib/node_modules/npm/")
}

func (d nodeDist) valid(dir string) bool {
	if st, err := os.Lstat(dir); err != nil || !st.IsDir() {
		return false
	}
	tree, err := os.OpenRoot(dir)
	if err != nil {
		return false
	}
	defer tree.Close()
	_, node, npm, npmSHA := d.files()
	for _, rel := range []string{node, npm} {
		st, err := tree.Lstat(rel)
		if err != nil || !st.Mode().IsRegular() || (rel == node && runtime.GOOS != "windows" && st.Mode().Perm()&0111 == 0) {
			return false
		}
	}
	var verifier download.Verifier
	return verifier.Valid(filepath.Join(dir, npm), 0, npmSHA) && verifier.Valid(filepath.Join(dir, node), 0, d.nodeSHA)
}

// Only explicit installation can fetch a runtime. Launches and startup
// checks are read-only and never change system Node, npm or PATH.
func privateNode(ctx context.Context, root string, allowDownload bool) (node, npmCLI string, err error) {
	if err := ctx.Err(); err != nil {
		return "", "", err
	}
	d := nodeDistribution(runtime.GOOS + "/" + runtime.GOARCH)
	if !filepath.IsAbs(root) || d.platform == "" {
		return "", "", errNode
	}
	dest := filepath.Join(root, d.name())
	if !d.valid(dest) {
		if !allowDownload {
			return "", "", errNode
		}
		if err := d.install(ctx, root, dest); err != nil {
			if ctx.Err() != nil {
				return "", "", ctx.Err()
			}
			return "", "", errNode
		}
	}
	_, node, npmCLI, _ = d.files()
	return filepath.Join(dest, node), filepath.Join(dest, npmCLI), nil
}

func (d nodeDist) install(ctx context.Context, root, dest string) error {
	if err := os.MkdirAll(root, 0700); err != nil {
		return err
	}
	scratch, err := os.MkdirTemp(root, ".node-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(scratch)
	ext, _, _, _ := d.files()
	filename := d.name() + ext
	archive := filepath.Join(scratch, filename)
	if err := download.File(ctx, "https://nodejs.org/dist/"+nodeRelease+"/"+filename, archive, d.bytes, d.archiveSHA, nil); err != nil {
		return err
	}
	stage := filepath.Join(scratch, "runtime")
	if err := os.Mkdir(stage, 0700); err != nil {
		return err
	}
	if err := download.ExtractFiltered(archive, stage, 1, d.keep); err != nil {
		return err
	}
	if !d.valid(stage) {
		return errNode
	}
	if ctx.Err() != nil {
		return ctx.Err()
	}
	// Replace only the incomplete directory for this pinned platform/version.
	if err := os.Rename(dest, filepath.Join(scratch, "old")); err != nil && !os.IsNotExist(err) {
		return err
	}
	return os.Rename(stage, dest)
}
