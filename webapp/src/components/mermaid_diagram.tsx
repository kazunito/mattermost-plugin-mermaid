import mermaid from 'mermaid';
import React, {useEffect, useState} from 'react';
import {FormattedMessage} from 'react-intl';

import {sanitizeMermaidSVG} from '../security/sanitize_svg';

type Props = {
    id: string;
    source: string;
};

export const mermaidConfig = {
    startOnLoad: false,
    securityLevel: 'strict' as const,
    htmlLabels: false,
    secure: ['secure', 'securityLevel', 'htmlLabels', 'startOnLoad', 'maxTextSize', 'maxEdges'],
    maxTextSize: 20000,
    maxEdges: 300,
    suppressErrorRendering: true,
    theme: 'neutral' as const,
};

mermaid.initialize(mermaidConfig);

export default function MermaidDiagram({id, source}: Props) {
    const [svg, setSvg] = useState('');
    const [error, setError] = useState('');
    const [showSource, setShowSource] = useState(false);

    useEffect(() => {
        let active = true;
        setSvg('');
        setError('');

        mermaid.render(id, source).
            then(({svg: rendered}) => {
                if (active) {
                    setSvg(sanitizeMermaidSVG(rendered));
                }
            }).
            catch((reason: unknown) => {
                if (active) {
                    setError(reason instanceof Error ? reason.message : String(reason));
                }
            });

        return () => {
            active = false;
        };
    }, [id, source]);

    return (
        <section className='mm-mermaid'>
            <div className='mm-mermaid__toolbar'>
                <button
                    className='mm-mermaid__toggle'
                    type='button'
                    onClick={() => setShowSource((current) => !current)}
                >
                    {showSource ? (
                        <FormattedMessage
                            defaultMessage='Hide source'
                            id='com.kazunito.mermaid.diagram.hide_source'
                        />
                    ) : (
                        <FormattedMessage
                            defaultMessage='Show source'
                            id='com.kazunito.mermaid.diagram.show_source'
                        />
                    )}
                </button>
            </div>
            {error && (
                <div
                    className='mm-mermaid__error'
                    role='alert'
                >
                    <strong>
                        <FormattedMessage
                            defaultMessage='Mermaid syntax error'
                            id='com.kazunito.mermaid.diagram.syntax_error'
                        />
                    </strong>
                    <div>{error}</div>
                </div>
            )}
            {!error && !svg && (
                <div className='mm-mermaid__loading'>
                    <FormattedMessage
                        defaultMessage='Rendering diagram…'
                        id='com.kazunito.mermaid.diagram.rendering'
                    />
                </div>
            )}
            {svg && (
                <div
                    className='mm-mermaid__canvas'
                    dangerouslySetInnerHTML={{__html: svg}}
                />
            )}
            {showSource && <pre className='mm-mermaid__source'><code>{source}</code></pre>}
        </section>
    );
}
