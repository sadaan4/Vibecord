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

import {
    MessageActions,
    MessageStore,
    React,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    useStateFromStores
} from "@webpack/common";

import { settings } from "./index";

export function Minimap({ channel }: { channel: any; }) {
    const channelId = channel?.id;
    const messages = useStateFromStores([MessageStore], () => channelId ? MessageStore.getMessages(channelId) : null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [viewport, setViewport] = useState({ top: 0, bottom: 0 });

    const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas || !messages) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const { width, height } = canvas;
        ctx.clearRect(0, 0, width, height);

        const msgArray = messages.toArray();
        const totalMessages = msgArray.length;
        if (totalMessages === 0) return;

        const styles = window.getComputedStyle(document.documentElement);
        const mentionColor = styles.getPropertyValue("--status-danger") || "rgb(242 63 67)";
        const imageColor = styles.getPropertyValue("--status-positive") || "rgb(35 165 90)";
        const msgColor = styles.getPropertyValue("--text-muted") || "rgb(181 186 193)";
        const viewportColor = styles.getPropertyValue("--background-modifier-selected") || "rgb(255 255 255 / 10%)";

        const markerHeight = Math.max(1, height / totalMessages);

        msgArray.forEach((msg, index) => {
            const y = (index / totalMessages) * height;

            if (settings.store.showMentions && msg.mentioned) {
                ctx.fillStyle = mentionColor;
                ctx.fillRect(0, y, width, Math.max(2, markerHeight));
            } else if (settings.store.showImages && (msg.attachments?.length > 0 || msg.embeds?.some((e: any) => e.type === "image"))) {
                ctx.fillStyle = imageColor;
                ctx.fillRect(width * 0.2, y, width * 0.6, markerHeight);
            } else {
                ctx.fillStyle = msgColor;
                ctx.globalAlpha = 0.2;
                ctx.fillRect(width * 0.3, y, width * 0.4, markerHeight);
                ctx.globalAlpha = 1.0;
            }
        });

        // Draw viewport
        ctx.fillStyle = viewportColor;
        const vTop = viewport.top * height;
        const vHeight = Math.max(5, (viewport.bottom - viewport.top) * height);
        ctx.fillRect(0, vTop, width, vHeight);
        ctx.strokeStyle = mentionColor;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1;
        ctx.strokeRect(0, vTop, width, vHeight);
        ctx.globalAlpha = 1.0;
    };

    useLayoutEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new ResizeObserver(() => {
            if (canvasRef.current && containerRef.current) {
                canvasRef.current.width = containerRef.current.clientWidth;
                canvasRef.current.height = containerRef.current.clientHeight;
                draw();
            }
        });

        observer.observe(container);
        return () => observer.disconnect();
    }, [messages]);

    useEffect(() => {
        draw();
    }, [messages, viewport]);

    useEffect(() => {
        const handleScroll = (e: Event) => {
            const scroller = e.target as HTMLElement;
            const top = scroller.scrollTop / scroller.scrollHeight;
            const bottom = (scroller.scrollTop + scroller.clientHeight) / scroller.scrollHeight;
            setViewport({ top, bottom });
        };

        const scroller = containerRef.current?.parentElement?.querySelector("[class*='scroller']");
        if (scroller) {
            scroller.addEventListener("scroll", handleScroll);
            handleScroll({ target: scroller } as any);
            return () => scroller.removeEventListener("scroll", handleScroll);
        }
    }, [channelId]);

    const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!messages || !canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const y = (e.clientY - rect.top) / rect.height;
        const msgArray = messages.toArray();
        const index = Math.min(msgArray.length - 1, Math.floor(y * msgArray.length));
        const targetMsg = msgArray[index];

        if (targetMsg) {
            MessageActions.jumpToMessage({
                channelId: targetMsg.channel_id,
                messageId: targetMsg.id,
                flash: true
            });
        }
    };

    return (
        <div
            ref={containerRef}
            className="vc-minimap-container"
            style={{
                width: settings.store.width,
                order: settings.store.position === "left" ? -1 : 1
            }}
        >
            <canvas
                ref={canvasRef}
                className="vc-minimap-canvas"
                onClick={handleClick}
            />
        </div>
    );
}
