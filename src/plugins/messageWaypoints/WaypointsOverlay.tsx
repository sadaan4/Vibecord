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

import { MessageActions, MessageStore, React,useStateFromStores } from "@webpack/common";

import { settings } from "./index";

interface WaypointsOverlayProps {
    channel: any;
}

export function WaypointsOverlay({ channel }: WaypointsOverlayProps) {
    const channelId = channel?.id;
    const waypoints = useStateFromStores([settings.store], () => settings.store.waypoints[channelId] || []);
    const markerColor = useStateFromStores([settings.store], () => settings.store.markerColor);

    // We also want to re-render when the message list changes so we can update the relative positions
    const messages = useStateFromStores([MessageStore], () => MessageStore.getMessages(channelId));

    if (!channelId || waypoints.length === 0) return null;

    const firstMsg = messages.first();
    const lastMsg = messages.last();

    if (!firstMsg || !lastMsg) return null;

    const firstId = BigInt(firstMsg.id);
    const lastId = BigInt(lastMsg.id);
    const range = lastId - firstId;

    if (range <= 0n) return null;

    return (
        <div className="vc-waypoints-overlay">
            {waypoints.map(messageId => {
                const id = BigInt(messageId);
                // Calculate relative position.
                // If it's outside the current range, we can still show it at the top/bottom or just clamp it.
                // For now, let's clamp it with a slight visual indication if it's far out.
                const percent = Number(((id - firstId) * 10000n) / range) / 100;
                const isVisible = id >= firstId && id <= lastId;

                return (
                    <div
                        key={messageId}
                        className={`vc-waypoint-marker ${isVisible ? "visible" : "out-of-range"}`}
                        style={{
                            top: `${Math.max(0, Math.min(100, percent))}%`,
                            backgroundColor: markerColor
                        }}
                        onClick={() => {
                            MessageActions.jumpToMessage({
                                channelId,
                                messageId,
                                flash: true,
                                jumpType: "INSTANT"
                            });
                        }}
                        title={`Jump to waypoint ${messageId}`}
                    />
                );
            })}
        </div>
    );
}
