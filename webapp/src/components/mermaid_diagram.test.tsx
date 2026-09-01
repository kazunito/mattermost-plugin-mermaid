import {fireEvent, render, screen} from '@testing-library/react';
import mermaid from 'mermaid';
import React from 'react';
import {IntlProvider} from 'react-intl';

jest.mock('mermaid', () => ({
    __esModule: true,
    default: {
        initialize: jest.fn(),
        render: jest.fn(),
    },
}));

import MermaidDiagram, {mermaidConfig} from './mermaid_diagram';

describe('MermaidDiagram configuration', () => {
    test('forces native SVG labels and prevents post directives from enabling HTML labels', () => {
        expect(mermaidConfig).toEqual(expect.objectContaining({
            securityLevel: 'strict',
            htmlLabels: false,
            secure: expect.arrayContaining(['securityLevel', 'htmlLabels']),
        }));
    });

    test('uses the translations registered for the Mattermost locale', () => {
        (mermaid.render as jest.Mock).mockReturnValue(new Promise(() => undefined));
        const messages = {
            'com.kazunito.mermaid.diagram.hide_source': 'ソースを隠す',
            'com.kazunito.mermaid.diagram.rendering': '図を描画しています…',
            'com.kazunito.mermaid.diagram.show_source': 'ソースを表示',
        };

        render(
            <IntlProvider
                locale='ja'
                messages={messages}
            >
                <MermaidDiagram
                    id='translated-diagram'
                    source='graph TD; A-->B'
                />
            </IntlProvider>,
        );

        expect(screen.getByText('図を描画しています…')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', {name: 'ソースを表示'}));
        expect(screen.getByRole('button', {name: 'ソースを隠す'})).toBeInTheDocument();
        expect(screen.getByText('graph TD; A-->B')).toBeInTheDocument();
    });
});
