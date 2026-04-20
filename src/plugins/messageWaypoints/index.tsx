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

import { NavContextMenuPatchCallback } from "@api/ContextMenu";
import { definePluginSettings } from "@api/Settings";
import { Devs } from "@utils/constants";
import definePlugin, { OptionType } from "@utils/types";
import { Menu, React } from "@webpack/common";

import { WaypointsOverlay } from "./WaypointsOverlay";

export const settings = definePluginSettings({
    waypoints: {
        type: OptionType.CUSTOM,
        // Map of channelId -> messageId[]
        default: {} as Record<string, string[]>,
        hidden: true
    },
    markerColor: {
        type: OptionType.STRING,
        description: "Color of the waypoint markers (CSS color)",
        default: "var(--brand-experiment)"
    }
});

export function toggleWaypoint(channelId: string, messageId: string) {
    const waypoints = { ...settings.store.waypoints };
    const channelWaypoints = waypoints[channelId] || [];

    if (channelWaypoints.includes(messageId)) {
        waypoints[channelId] = channelWaypoints.filter(id => id !== messageId);
    } else {
        waypoints[channelId] = [...channelWaypoints, messageId].sort((a, b) => (BigInt(a) < BigInt(b) ? -1 : 1));
    }

    if (waypoints[channelId].length === 0) {
        delete waypoints[channelId];
    }

    settings.store.waypoints = waypoints;
}

const messageContextMenuPatch: NavContextMenuPatchCallback = (children, props) => {
    const { message } = props;
    if (!message) return;

    const channelId = message.channel_id;
    const messageId = message.id;
    const isWaypoint = settings.store.waypoints[channelId]?.includes(messageId);

    children.push(
        <Menu.MenuSeparator />,
        <Menu.MenuItem
            id="toggle-waypoint"
            label={isWaypoint ? "Remove Waypoint" : "Add Waypoint"}
            action={() => toggleWaypoint(channelId, messageId)}
        />
    );
};

export default definePlugin({
    name: "MessageWaypoints",
    description: "Mark specific messages as waypoints and quickly jump to them via a minimap-like sidebar.",
    authors: [Devs.nin0dev],
    settings,

    patches: [
        {
            find: "className:\\i.messagesWrapper",
            replacement: {
                match: /(children:\[)/,
                replace: "$1<ErrorBoundary noop>$self.OverlayWrapper(arguments[0])</ErrorBoundary>,"
            }
        }
    ],

    OverlayWrapper(props: any) {
        return <WaypointsOverlay channel={props.channel} />;
    },

    contextMenus: {
        "message": messageContextMenuPatch
    }
});
