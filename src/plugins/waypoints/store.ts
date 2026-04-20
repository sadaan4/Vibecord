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

import { definePluginSettings } from "@api/Settings";
import { OptionType } from "@utils/types";

export interface Waypoint {
    messageId: string;
    channelId: string;
    label?: string;
    color?: string;
    timestamp: number;
}

export const settings = definePluginSettings({
    waypoints: {
        type: OptionType.CUSTOM,
        // Map of channelId -> Waypoint[]
        default: {} as Record<string, Waypoint[]>,
        hidden: true
    }
});

export function toggleWaypoint(channelId: string, messageId: string) {
    const channelWaypoints = settings.store.waypoints[channelId] || [];
    const index = channelWaypoints.findIndex(w => w.messageId === messageId);

    if (index > -1) {
        settings.store.waypoints[channelId] = channelWaypoints.filter(w => w.messageId !== messageId);
    } else {
        const newWaypoint: Waypoint = {
            messageId,
            channelId,
            timestamp: Date.now()
        };
        settings.store.waypoints[channelId] = [...channelWaypoints, newWaypoint];
    }

    // Force update because it's a nested object
    settings.store.waypoints = { ...settings.store.waypoints };
}

export function hasWaypoint(channelId: string, messageId: string) {
    return (settings.store.waypoints[channelId] || []).some(w => w.messageId === messageId);
}
