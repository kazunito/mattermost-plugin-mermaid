import {getTranslations} from './i18n';

describe('getTranslations', () => {
    test('returns translations for supported Mattermost locales', () => {
        expect(getTranslations('en')['com.kazunito.mermaid.post.show_more']).toBe('Show more');
        expect(getTranslations('ja')['com.kazunito.mermaid.post.show_more']).toBe('さらに表示');
        expect(getTranslations('ja')['com.kazunito.mermaid.diagram.show_source']).toBe('ソースを表示');
    });

    test('falls back to default messages for unsupported locales', () => {
        expect(getTranslations('fr')).toEqual({});
    });
});
