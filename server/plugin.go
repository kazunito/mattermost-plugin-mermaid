package main

import (
	"regexp"

	"github.com/mattermost/mattermost/server/public/model"
	"github.com/mattermost/mattermost/server/public/plugin"
)

const mermaidPostType = "custom_mermaid"

var mermaidBlockPattern = regexp.MustCompile("(?ims)^```[\\t ]*mermaid[\\t ]*\\r?$.*?^```[\\t ]*\\r?$")

// Plugin marks regular posts containing Mermaid blocks with a custom post type.
type Plugin struct{ plugin.MattermostPlugin }

func hasMermaidBlock(message string) bool {
	return mermaidBlockPattern.MatchString(message)
}

func updatePostType(post *model.Post) *model.Post {
	hasDiagram := hasMermaidBlock(post.Message)

	if hasDiagram && (post.Type == "" || post.Type == mermaidPostType) {
		if post.Type == mermaidPostType {
			return nil
		}
		updated := post.Clone()
		updated.Type = mermaidPostType
		return updated
	}

	if !hasDiagram && post.Type == mermaidPostType {
		updated := post.Clone()
		updated.Type = ""
		return updated
	}

	return nil
}

func (p *Plugin) MessageWillBePosted(_ *plugin.Context, post *model.Post) (*model.Post, string) {
	return updatePostType(post), ""
}

func (p *Plugin) MessageWillBeUpdated(_ *plugin.Context, newPost, _ *model.Post) (*model.Post, string) {
	if updated := updatePostType(newPost); updated != nil {
		return updated, ""
	}

	// Unlike MessageWillBePosted, returning nil from this hook rejects the edit.
	return newPost, ""
}
