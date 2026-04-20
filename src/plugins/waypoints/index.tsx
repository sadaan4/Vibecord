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

import { findGroupChildrenByChildId, NavContextMenuPatchCallback } from "@api/ContextMenu";
import ErrorBoundary from "@components/ErrorBoundary";
import { Devs } from "@utils/constants";
import definePlugin from "@utils/types";
import { Menu, React } from "@webpack/common";

import { hasWaypoint, settings, toggleWaypoint } from "./store";
import { WaypointsGutter } from "./WaypointsGutter";

const messageContextMenuPatch: NavContextMenuPatchCallback = (children, props) => {
    const { message } = props;
    if (!message) return;

    const group = findGroupChildrenByChildId("copy-link", children) ?? children;

    const exists = hasWaypoint(message.channel_id, message.id);

    group.push(
        <Menu.MenuItem
            id="toggle-waypoint"
            label={exists ? "Remove Waypoint" : "Add Waypoint"}
            action={() => toggleWaypoint(message.channel_id, message.id)}
        />
    );
};

export default definePlugin({
    name: "Waypoints",
    description: "Mark specific messages as waypoints and navigate through them via a spatial gutter.",
    authors: [Devs.nin0dev],
    settings,

    patches: [
        {
            find: "className:\\i.messagesWrapper",
            replacement: {
                match: /(children:\[)/,
                replace: "$1$self.renderGutter(arguments[0]),"
            }
        }
    ],

    renderGutter(props: any) {
        return (
            <ErrorBoundary key="vc-waypoints" noop>
                <WaypointsGutter channel={props.channel} />
            </ErrorBoundary>
        );
    },

    contextMenus: {
        "message": messageContextMenuPatch
    }
});
