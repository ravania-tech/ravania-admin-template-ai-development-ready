package handler

import (
	"go/ast"
	"go/parser"
	"go/token"
	"path/filepath"
	"strings"
	"testing"
)

func TestHandlersDoNotExposeRawErrorsInAPIResponses(t *testing.T) {
	files, err := filepath.Glob("*.go")
	if err != nil {
		t.Fatalf("list handler files: %v", err)
	}

	for _, name := range files {
		if strings.HasSuffix(name, "_test.go") {
			continue
		}
		file, err := parser.ParseFile(token.NewFileSet(), name, nil, 0)
		if err != nil {
			t.Fatalf("parse %s: %v", name, err)
		}
		ast.Inspect(file, func(node ast.Node) bool {
			call, ok := node.(*ast.CallExpr)
			if !ok || !isWriteErrorCall(call.Fun) {
				return true
			}
			for _, argument := range call.Args {
				ast.Inspect(argument, func(child ast.Node) bool {
					inner, ok := child.(*ast.CallExpr)
					selector, selected := innerFunSelector(inner)
					if ok && selected && selector.Sel.Name == "Error" {
						t.Errorf("%s exposes err.Error() through WriteError; log the cause and return a stable user message", name)
					}
					return true
				})
			}
			return true
		})
	}
}

func isWriteErrorCall(expression ast.Expr) bool {
	selector, ok := expression.(*ast.SelectorExpr)
	return ok && selector.Sel.Name == "WriteError"
}

func innerFunSelector(call *ast.CallExpr) (*ast.SelectorExpr, bool) {
	if call == nil {
		return nil, false
	}
	selector, ok := call.Fun.(*ast.SelectorExpr)
	return selector, ok
}
