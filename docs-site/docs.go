// Package docssite serves the Azeonics Comply documentation, a static
// Starlight site built into dist/ (see astro.config.mjs) and mounted by
// probod under /docs.
package docssite

import (
	"crypto/sha256"
	"embed"
	"encoding/base64"
	"fmt"
	"io/fs"
	"net/http"
	"regexp"
	"sort"
	"strings"
)

//go:embed all:dist
var staticFiles embed.FS

// PathPrefix is where the site is mounted; it must match `base` in
// astro.config.mjs.
const PathPrefix = "/docs"

var inlineScript = regexp.MustCompile(`(?s)<script((?:\s[^>]*)?)>(.*?)</script>`)

// Handler serves the built docs. Requests are expected with PathPrefix
// already stripped.
type Handler struct {
	files    http.Handler
	notFound []byte
	csp      string
}

func NewHandler() (*Handler, error) {
	dist, err := fs.Sub(staticFiles, "dist")
	if err != nil {
		return nil, err
	}

	hashes, err := inlineScriptHashes(dist)
	if err != nil {
		return nil, err
	}

	notFound, _ := fs.ReadFile(dist, "404.html")

	scriptSrc := "'self' 'wasm-unsafe-eval'"
	if len(hashes) > 0 {
		scriptSrc += " " + strings.Join(hashes, " ")
	}

	return &Handler{
		files:    http.FileServer(http.FS(dist)),
		notFound: notFound,
		csp: strings.Join([]string{
			"default-src 'self'",
			"script-src " + scriptSrc,
			"style-src 'self' 'unsafe-inline'",
			"img-src 'self' data:",
			"font-src 'self' data:",
			"connect-src 'self'",
			"worker-src 'self' blob:",
			"object-src 'none'",
			"base-uri 'self'",
			"form-action 'self'",
			"frame-ancestors 'self'",
		}, "; "),
	}, nil
}

func (h *Handler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Security-Policy", h.csp)
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")

	if strings.HasPrefix(r.URL.Path, "/_astro/") {
		w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
	} else {
		w.Header().Set("Cache-Control", "public, max-age=300")
	}

	if h.notFound != nil && !h.exists(r.URL.Path) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.WriteHeader(http.StatusNotFound)
		_, _ = w.Write(h.notFound)
		return
	}

	h.files.ServeHTTP(w, r)
}

func (h *Handler) exists(urlPath string) bool {
	dist, _ := fs.Sub(staticFiles, "dist")
	p := strings.Trim(urlPath, "/")
	if p == "" {
		return true
	}
	info, err := fs.Stat(dist, p)
	if err != nil {
		return false
	}
	if info.IsDir() {
		_, err = fs.Stat(dist, p+"/index.html")
		return err == nil
	}
	return true
}

// inlineScriptHashes returns CSP source expressions for every distinct
// inline <script> in the built HTML, so the policy can stay free of
// 'unsafe-inline'.
func inlineScriptHashes(dist fs.FS) ([]string, error) {
	seen := map[string]struct{}{}

	err := fs.WalkDir(dist, ".", func(path string, d fs.DirEntry, err error) error {
		if err != nil || d.IsDir() || !strings.HasSuffix(path, ".html") {
			return err
		}
		b, err := fs.ReadFile(dist, path)
		if err != nil {
			return fmt.Errorf("cannot read %s: %w", path, err)
		}
		for _, m := range inlineScript.FindAllSubmatch(b, -1) {
			if strings.Contains(string(m[1]), "src=") || len(m[2]) == 0 {
				continue
			}
			sum := sha256.Sum256(m[2])
			seen["'sha256-"+base64.StdEncoding.EncodeToString(sum[:])+"'"] = struct{}{}
		}
		return nil
	})
	if err != nil {
		return nil, err
	}

	out := make([]string, 0, len(seen))
	for h := range seen {
		out = append(out, h)
	}
	sort.Strings(out)
	return out, nil
}
