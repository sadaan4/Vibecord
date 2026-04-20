/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2024 Devs.nin0.dev and contributors
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

import "./style.css";

import { definePluginSettings } from "@api/Settings";
import ErrorBoundary from "@components/ErrorBoundary";
import { Devs } from "@utils/constants";
import definePlugin, { OptionType } from "@utils/types";
import { React } from "@webpack/common";

import Minimap from "./Minimap";

const settings = definePluginSettings({
    width: {
        type: OptionType.NUMBER,
        description: "The width of the minimap in pixels",
        default: 60
    },
    showAuthors: {
        type: OptionType.BOOLEAN,
        description: "Show author colors on the minimap",
        default: true
    },
    position: {
        type: OptionType.SELECT,
        description: "The position of the minimap",
        options: [
            { label: "Left", value: "left" },
            { label: "Right", value: "right" }
        ],
        default: "right"
    }
});

export default definePlugin({
    name: "Minimap",
    description: "Adds a high-performance minimap to the message list for quick navigation.",
    authors: [Devs.nin0dev],
    settings,

    patches: [
        {
            find: "className:\\i.messagesWrapper",
            replacement: {
                match: /(children:\[)/,
                replace: "$1$self.renderWrapper(arguments[0]),"
            }
        }
    ],

    renderWrapper(props: any) {
        return <ErrorBoundary noop>{this.renderMinimap(props)}</ErrorBoundary>;
    },

    renderMinimap(props: any) {
        if (!props.channel) return null;
        return <Minimap channel={props.channel} settings={settings.store} />;
    }
});
