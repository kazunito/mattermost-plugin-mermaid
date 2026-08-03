jest.mock('mermaid', () => ({
    __esModule: true,
    default: {
        initialize: jest.fn(),
        render: jest.fn(),
    },
}));

import {mermaidConfig} from './mermaid_diagram';

describe('MermaidDiagram configuration', () => {
    test('forces native SVG labels and prevents post directives from enabling HTML labels', () => {
        expect(mermaidConfig).toEqual(expect.objectContaining({
            securityLevel: 'strict',
            htmlLabels: false,
            secure: expect.arrayContaining(['securityLevel', 'htmlLabels']),
        }));
    });
});
