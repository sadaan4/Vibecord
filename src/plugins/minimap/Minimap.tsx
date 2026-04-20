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

import { findCssClassesLazy } from "@webpack";
import {
    GuildMemberStore,
    MessageStore,
    React,
    useStateFromStores
} from "@webpack/common";

const ScrollerClasses = findCssClassesLazy("messagesWrapper", "scroller");

interface MinimapProps {
    channel: any;
    settings: any;
}

export default function Minimap({ channel, settings }: MinimapProps) {
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const messages = useStateFromStores([MessageStore], () => MessageStore.getMessages(channel.id).toArray());

    const [scroller, setScroller] = React.useState<HTMLElement | null>(null);
    const [viewport, setViewport] = React.useState({ top: 0, height: 0, scrollHeight: 1 });

    React.useLayoutEffect(() => {
        const { messagesWrapper, scroller: scrollerClass } = ScrollerClasses;
        const wrapper = document.querySelector(`.${messagesWrapper}`);
        const el = wrapper?.querySelector(`.${scrollerClass}`) as HTMLElement;
        if (el) {
            setScroller(el);
            const updateViewport = () => {
                setViewport({
                    top: el.scrollTop,
                    height: el.clientHeight,
                    scrollHeight: el.scrollHeight
                });
            };
            el.addEventListener("scroll", updateViewport);
            const resizeObserver = new ResizeObserver(updateViewport);
            resizeObserver.observe(el);
            updateViewport();
            return () => {
                el.removeEventListener("scroll", updateViewport);
                resizeObserver.disconnect();
            };
        }
    }, [channel.id]);

    React.useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        ctx.clearRect(0, 0, rect.width, rect.height);

        if (messages.length === 0) return;

        const guildId = channel.guild_id;
        const totalHeight = rect.height;
        const messageCount = messages.length;

        // Cache resolved colors to avoid calling getComputedStyle in the loop
        const colorCache: Record<string, string> = {};
        const getResolvedColor = (color: string) => {
            if (colorCache[color]) return colorCache[color];
            if (color.startsWith("var")) {
                const resolved = getComputedStyle(document.body).getPropertyValue(color.slice(4, -1)) || "#888";
                colorCache[color] = resolved;
                return resolved;
            }
            return color;
        };

        const defaultColor = getResolvedColor("var(--text-muted)");

        // Draw messages
        messages.forEach((msg: any, index: number) => {
            const y = (index / messageCount) * totalHeight;
            const h = Math.max(1, totalHeight / messageCount);

            let color = defaultColor;
            if (settings.showAuthors && guildId) {
                const member = GuildMemberStore.getMember(guildId, msg.author.id);
                if (member?.colorString) {
                    color = member.colorString;
                }
            }

            ctx.fillStyle = color;
            ctx.fillRect(10, y, rect.width - 20, h - 1);
        });

        // Draw viewport highlight
        const vY = (viewport.top / viewport.scrollHeight) * totalHeight;
        const vH = (viewport.height / viewport.scrollHeight) * totalHeight;

        ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
        ctx.lineWidth = 1;
        ctx.fillRect(0, vY, rect.width, vH);
        ctx.strokeRect(0.5, vY + 0.5, rect.width - 1, vH - 1);

    }, [messages, viewport, settings, channel.id]);

    const scrollTo = (clientY: number) => {
        if (!scroller || !canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const y = clientY - rect.top;
        const ratio = y / rect.height;
        scroller.scrollTop = ratio * scroller.scrollHeight - viewport.height / 2;
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        scrollTo(e.clientY);

        const handleMouseMove = (ev: MouseEvent) => {
            scrollTo(ev.clientY);
        };

        const handleMouseUp = () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);
    };

    return (
        <canvas
            ref={canvasRef}
            className={`vc-minimap vc-minimap-${settings.position}`}
            style={{ width: settings.width }}
            onMouseDown={handleMouseDown}
        />
    );
}
