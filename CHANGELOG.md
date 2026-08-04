# Changelog

## 0.1.4

- Fix post edits being rejected when the Mermaid post type does not need to change.
- Add regression coverage for regular, Mermaid, and other custom post edits.

## 0.1.3

- Render labels as native SVG text so security sanitization does not remove them.
- Reject unexpected HTML labels instead of displaying an empty diagram.

## 0.1.2

- Sanitize Mermaid-generated SVG before inserting it into Mattermost.
- Remove active SVG content and external SVG/CSS network references.
- Add malicious-SVG regression tests and production dependency auditing in CI.
- Update build dependencies to remove known high-severity development vulnerabilities.

## 0.1.1

- Bundle Mermaid and all diagram implementations into `main.js` so Mattermost does not need to serve additional Webpack chunks.
- Fix `Loading chunk 5101 failed` when rendering a diagram after installation.

## 0.1.0

- Initial Mermaid fenced-code rendering for Mattermost posts.
