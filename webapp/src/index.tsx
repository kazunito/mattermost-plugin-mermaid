// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import manifest from 'manifest';
import type {Store} from 'redux';

import type {GlobalState} from '@mattermost/types/store';

import type {PluginRegistry} from 'types/mattermost-webapp';

import MermaidPost from './components/mermaid_post';
import {getTranslations} from './i18n';
import './styles.scss';

export default class Plugin {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
    public async initialize(registry: PluginRegistry, store: Store<GlobalState>) {
        registry.registerTranslations(getTranslations);
        registry.registerPostTypeComponent('custom_mermaid', MermaidPost);
    }
}

declare global {
    interface Window {
        registerPlugin(pluginId: string, plugin: Plugin): void;
        PostUtils: {
            formatText(text: string, options?: Record<string, unknown>): string;
            messageHtmlToComponent(html: string, isRHS?: boolean, options?: Record<string, unknown>): React.ReactNode;
        };
    }
}

window.registerPlugin(manifest.id, new Plugin());
