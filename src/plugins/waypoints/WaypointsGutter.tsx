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

import { MessageActions, MessageStore, React, useStateFromStores } from "@webpack/common";

import { settings } from "./store";

export function WaypointsGutter({ channel }: { channel: any; }) {
    const waypoints = useStateFromStores([settings.store], () => settings.store.waypoints[channel?.id] || []);
    const messages = useStateFromStores([MessageStore], () => MessageStore.getMessages(channel?.id));

    if (!channel || waypoints.length === 0) return null;

    const messageList = messages.toArray();
    const totalMessages = messageList.length;

    if (totalMessages <= 1) return null;

    const messageMap = new Map(messageList.map((m, i) => [m.id, i]));

    return (
        <div className="vc-waypoints-gutter">
            {waypoints.map(wp => {
                const index = messageMap.get(wp.messageId);
                if (typeof index !== "number") return null;

                const top = (index / (totalMessages - 1)) * 100;

                return (
                    <div
                        key={wp.messageId}
                        className="vc-waypoint-marker"
                        style={{ top: `${top}%` }}
                        onClick={() => {
                            MessageActions.jumpToMessage({
                                channelId: channel.id,
                                messageId: wp.messageId,
                                flash: true,
                                jumpType: "INSTANT"
                            });
                        }}
                    />
                );
            })}
        </div>
    );
}
