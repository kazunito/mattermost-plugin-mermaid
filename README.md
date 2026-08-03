# Mattermost Mermaid Plugin

Renders fenced `mermaid` code blocks as diagrams in Mattermost posts. The plugin is self-contained and does not send diagram source to an external service or CDN.

> [!IMPORTANT]
> **Mattermost mobile apps are not supported.** Mermaid diagrams are rendered only in the Web and Desktop clients because Mattermost mobile apps do not load Web App plugins.
>
> **Mattermostモバイルアプリは非対応です。** モバイルアプリはWeb Appプラグインを読み込まないため、Mermaid図を表示できません。Web版またはDesktop版を使用してください。

## Requirements

- Mattermost Server 11.8 or later
- Web or Desktop client (Mattermost mobile clients do not load web app plugins)
- Permission to install custom plugins

## Usage

Post a fenced Mermaid block:

````markdown
Before the diagram.

```mermaid
sequenceDiagram
    Alice->>Bob: Hello
    Bob-->>Alice: Hi
```

After the diagram.
````

Normal Markdown and multiple Mermaid blocks may be mixed in one post. Each diagram includes a source toggle. Invalid syntax produces an inline error instead of breaking the post.

## Security

- Mermaid is bundled in the plugin; no CDN is used.
- Rendering uses `securityLevel: strict`.
- HTML labels and click callbacks remain disabled by strict mode.
- Labels are rendered as native SVG text instead of `foreignObject` HTML.
- Generated SVG is sanitized again before insertion into Mattermost.
- Scripts, event handlers, `foreignObject`, and external SVG/CSS URL references are removed.
- Diagram input is limited to 20,000 characters and 300 edges.
- Mermaid security settings are marked secure so post directives cannot lower them.
- The server does not render or execute diagram content.
- CI rejects high-severity vulnerabilities in production dependencies.

Only install plugin bundles built from a source you trust. Mattermost plugins are not sandboxed.

## Build

The repository follows the standard Mattermost plugin build layout.

```bash
make test
make dist
```

The installable bundle is generated under `dist/`:

```text
dist/com.kazunito.mermaid-<version>.tar.gz
```

## Installation

Upload the generated `.tar.gz` in **System Console → Plugins → Plugin Management**, or install it locally on the server:

```bash
sudo -u mattermost mmctl --local plugin add /path/to/com.kazunito.mermaid-<version>.tar.gz
sudo -u mattermost mmctl --local plugin enable com.kazunito.mermaid
```

If nginx rejects browser uploads with HTTP 413, use `mmctl --local` or raise the proxy upload limit.

## Behavior and limitations

- New or edited regular posts containing a Mermaid fence are marked as `custom_mermaid` by the server plugin.
- Removing all Mermaid fences from an edited post restores its regular post type.
- Posts owned by another custom post type are not modified.
- Posts created before plugin installation must be edited before they receive the custom post type.
- Mattermost mobile apps do not render Mermaid diagrams. This is a limitation of Mattermost's mobile plugin support, not a diagram syntax error.

## Development

Useful targets from the Mattermost starter build system:

```bash
make check-style
make test
make dist
make deploy
make watch
```

`make deploy` and `make watch` require a configured local Mattermost development server.

## License

Apache License 2.0. See [LICENSE](LICENSE).
