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
import { Devs } from "@utils/constants";
import definePlugin, { OptionType } from "@utils/types";
import { React } from "@webpack/common";

import { Minimap } from "./Minimap";

export const settings = definePluginSettings({
    width: {
        type: OptionType.NUMBER,
        description: "The width of the minimap in pixels",
        default: 40,
        restartNeeded: false
    },
    showMentions: {
        type: OptionType.BOOLEAN,
        description: "Highlight mentions in the minimap",
        default: true,
        restartNeeded: false
    },
    showImages: {
        type: OptionType.BOOLEAN,
        description: "Highlight images/attachments in the minimap",
        default: true,
        restartNeeded: false
    },
    position: {
        type: OptionType.SELECT,
        description: "Position of the minimap",
        options: [
            { label: "Left", value: "left" },
            { label: "Right", value: "right" }
        ],
        default: "right",
        restartNeeded: true
    }
});

export default definePlugin({
    name: "ChannelMinimap",
    description: "Adds a high-performance minimap to the channel message list for quick navigation and overview.",
    authors: [Devs.nin0dev],
    settings,

    patches: [
        {
            find: "className:\\i.messagesWrapper",
            replacement: {
                match: /(children:\[)/,
                replace: "$1<ErrorBoundary noop>$self.MinimapWrapper(arguments[0])</ErrorBoundary>,"
            }
        }
    ],

    MinimapWrapper(props: any) {
        return <Minimap channel={props.channel} />;
    }
});
