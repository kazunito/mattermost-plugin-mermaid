package main

import (
	"testing"

	"github.com/mattermost/mattermost/server/public/model"
	"github.com/stretchr/testify/require"
)

func TestHasMermaidBlock(t *testing.T) {
	tests := []struct {
		name    string
		message string
		want    bool
	}{
		{"basic", "```mermaid\ngraph TD\nA-->B\n```", true},
		{"case and whitespace", "before\n``` Mermaid  \r\nsequenceDiagram\r\nA->>B: Hi\r\n```\r\nafter", true},
		{"multiple", "```mermaid\ngraph LR\nA-->B\n```\n\n```mermaid\npie\n\"A\" : 1\n```", true},
		{"other language", "```javascript\nconst mermaid = true;\n```", false},
		{"inline fence", "text ```mermaid\ngraph TD\nA-->B\n```", false},
		{"unclosed", "```mermaid\ngraph TD\nA-->B", false},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			require.Equal(t, test.want, hasMermaidBlock(test.message))
		})
	}
}

func TestUpdatePostType(t *testing.T) {
	t.Run("marks regular Mermaid post", func(t *testing.T) {
		post := &model.Post{Type: "", Message: "```mermaid\ngraph TD\nA-->B\n```"}
		updated := updatePostType(post)

		require.NotNil(t, updated)
		require.Equal(t, mermaidPostType, updated.Type)
		require.Empty(t, post.Type, "the hook must not mutate the input")
	})

	t.Run("does not hijack another custom type", func(t *testing.T) {
		post := &model.Post{Type: "custom_poll", Message: "```mermaid\ngraph TD\nA-->B\n```"}
		require.Nil(t, updatePostType(post))
	})

	t.Run("leaves an already marked post unchanged", func(t *testing.T) {
		post := &model.Post{Type: mermaidPostType, Message: "```mermaid\ngraph TD\nA-->B\n```"}
		require.Nil(t, updatePostType(post))
	})

	t.Run("restores regular type after diagram removal", func(t *testing.T) {
		post := &model.Post{Type: mermaidPostType, Message: "plain text"}
		updated := updatePostType(post)

		require.NotNil(t, updated)
		require.Empty(t, updated.Type)
	})
}
