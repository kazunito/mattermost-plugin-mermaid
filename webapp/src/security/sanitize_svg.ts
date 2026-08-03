import DOMPurify from 'dompurify';

const externalReferenceAttributes = new Set(['href', 'src', 'xlink:href']);
const cssURLPattern = /url\(\s*(['"]?)(.*?)\1\s*\)/gi;
const cssImportPattern = /@import\s+[^;]+;?/gi;

function removeExternalCSSReferences(css: string): string {
    return css.
        replace(cssImportPattern, '').
        replace(cssURLPattern, (match, _quote: string, url: string) => (
            url.trim().startsWith('#') ? match : 'none'
        ));
}

// Mermaid already sanitizes output in strict mode. This second pass protects
// Mattermost if a future Mermaid parser bug emits active SVG content.
export function sanitizeMermaidSVG(svg: string): string {
    const renderedDocument = new DOMParser().parseFromString(svg, 'image/svg+xml');
    const hasHTMLLabels = Array.from(renderedDocument.getElementsByTagName('*')).some((element) => (
        element.localName.toLowerCase() === 'foreignobject'
    ));

    if (hasHTMLLabels) {
        throw new Error('Mermaid returned unsupported HTML labels');
    }

    const sanitized = DOMPurify.sanitize(svg, {
        USE_PROFILES: {svg: true, svgFilters: true},
        FORBID_TAGS: ['foreignObject', 'script'],
    }) as string;
    const document = new DOMParser().parseFromString(sanitized, 'image/svg+xml');

    if (document.querySelector('parsererror') || document.documentElement.tagName.toLowerCase() !== 'svg') {
        throw new Error('Mermaid returned invalid SVG');
    }

    for (const element of Array.from(document.querySelectorAll('*'))) {
        for (const attribute of Array.from(element.attributes)) {
            const name = attribute.name.toLowerCase();
            const value = attribute.value.trim();

            if (name.startsWith('on')) {
                element.removeAttribute(attribute.name);
            } else if (externalReferenceAttributes.has(name) && !value.startsWith('#')) {
                element.removeAttribute(attribute.name);
            } else if (name === 'style') {
                element.setAttribute(attribute.name, removeExternalCSSReferences(attribute.value));
            }
        }
    }

    for (const style of Array.from(document.querySelectorAll('style'))) {
        style.textContent = removeExternalCSSReferences(style.textContent || '');
    }

    return new XMLSerializer().serializeToString(document.documentElement);
}
