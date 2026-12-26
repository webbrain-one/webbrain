package desktop

import "github.com/ebitengine/purego/objc"

// Notes reuses its document view. Retain the selected row, never its
// contents, row number or the selection in the separate folder outline.
type noteSelection struct {
	table, row id
}

func (n noteSelection) close() {
	if n.row != 0 {
		release(n.row)
		release(n.table)
	}
}

func (n noteSelection) same(other noteSelection) bool {
	if n.row == 0 || other.row == 0 {
		return n.row == other.row
	}
	return equal(n.table, other.table) && equal(n.row, other.row)
}

func (n noteSelection) unchanged() bool {
	if n.row == 0 {
		return true
	}
	current := selectedRow(n.table)
	defer current.close()
	return n.same(current)
}

func selectedRow(table id) noteSelection {
	var rows id
	if copyAttribute(table, ns("AXSelectedRows"), &rows) != 0 || rows == 0 {
		return noteSelection{}
	}
	defer release(rows)
	if typeID(rows) != arrayID() || objc.Send[int](rows, sel("count")) != 1 {
		return noteSelection{}
	}
	row := rows.Send(sel("objectAtIndex:"), 0)
	if row == 0 || typeID(row) != elementID() || attr(row, "AXRole") != "AXRow" {
		return noteSelection{}
	}
	return noteSelection{retain(table), retain(row)}
}

// Limit the walk to the split view containing the editor and the scroll
// areas directly inside it. Do not traverse any note, row or cell.
func selectedNote(field id) noteSelection {
	scroll := element(field, "AXParent")
	if scroll == 0 {
		return noteSelection{}
	}
	defer release(scroll)
	split := element(scroll, "AXParent")
	if split == 0 {
		return noteSelection{}
	}
	defer release(split)
	if attr(scroll, "AXRole") != "AXScrollArea" || attr(split, "AXRole") != "AXSplitGroup" {
		return noteSelection{}
	}
	var table id
	for _, area := range structuralChildren(split) {
		if equal(area, scroll) || attr(area, "AXRole") != "AXScrollArea" {
			continue
		}
		for _, child := range structuralChildren(area) {
			if attr(child, "AXRole") == "AXTable" {
				if table != 0 {
					return noteSelection{}
				}
				table = child
			}
		}
	}
	if table == 0 {
		return noteSelection{}
	}
	return selectedRow(table)
}

// The caller owns an autorelease pool for the duration of inspection.
func structuralChildren(parent id) []id {
	var children id
	if copyAttribute(parent, ns("AXChildren"), &children) != 0 || children == 0 {
		return nil
	}
	if typeID(children) != arrayID() {
		release(children)
		return nil
	}
	children.Send(sel("autorelease"))
	count := objc.Send[int](children, sel("count"))
	if count < 1 || count > 16 {
		return nil
	}
	result := make([]id, 0, count)
	for i := 0; i < count; i++ {
		child := children.Send(sel("objectAtIndex:"), i)
		if child == 0 || typeID(child) != elementID() {
			return nil
		}
		result = append(result, child)
	}
	return result
}
