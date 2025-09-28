import { NPCState, GameContext, NPCBehavior } from './types/Interfaces';

export class AIBehaviorExecutor {
    private static readonly EXECUTION_TIMEOUT = 50; // milliseconds

    static createBehaviorFromCode(code: string): NPCBehavior | null {
        try {
            // Wrap the code in a safe function
            const wrappedCode = `
                return function(npc, context, deltaTime) {
                    try {
                        ${code}
                    } catch (e) {
                        console.warn('AI behavior error:', e);
                    }
                };
            `;

            // Create behavior function with limited scope
            const behaviorFunction = new Function(wrappedCode)();

            return {
                update: (npc: NPCState, context: GameContext, deltaTime: number) => {
                    const startTime = performance.now();

                    // Store original values for validation
                    const originalSize = npc.size;
                    const originalPosition = { ...npc.position };
                    const originalColor = npc.color;

                    try {
                        // Execute with timeout protection
                        behaviorFunction(npc, context, deltaTime);

                        // Check execution time
                        if (performance.now() - startTime > AIBehaviorExecutor.EXECUTION_TIMEOUT) {
                            console.warn('AI behavior execution timeout');
                        }

                        // Validate AI changes
                        if (!isFinite(npc.size) || npc.size <= 0 || npc.size > 100) {
                            console.warn('AI set invalid size, reverting:', npc.size);
                            npc.size = originalSize;
                        }

                        if (!isFinite(npc.position.x) || !isFinite(npc.position.y)) {
                            console.warn('AI set invalid position, reverting:', npc.position);
                            npc.position = originalPosition;
                        }

                        if (!isFinite(npc.velocity.x) || !isFinite(npc.velocity.y)) {
                            console.warn('AI set invalid velocity, resetting:', npc.velocity);
                            npc.velocity.x = 0;
                            npc.velocity.y = 0;
                        }

                        // Clamp velocity to reasonable bounds
                        npc.velocity.x = Math.max(-500, Math.min(500, npc.velocity.x));
                        npc.velocity.y = Math.max(-500, Math.min(500, npc.velocity.y));

                        // Validate color
                        if (typeof npc.color !== 'string' || npc.color.length === 0) {
                            npc.color = originalColor;
                        }

                    } catch (error) {
                        console.warn('AI behavior execution failed, reverting changes:', error);
                        // Revert all changes on error
                        npc.size = originalSize;
                        npc.position = originalPosition;
                        npc.color = originalColor;
                        npc.velocity.x = 0;
                        npc.velocity.y = 0;
                    }
                }
            };
        } catch (error) {
            console.error('Failed to create AI behavior:', error);
            return null;
        }
    }

    static createFallbackBehavior(): NPCBehavior {
        return {
            update: (npc: NPCState, context: GameContext, deltaTime: number) => {
                // Simple pulsing animation as fallback
                const time = context.gameTime;
                const originalSize = npc.customData.originalSize || npc.size;
                npc.size = originalSize + Math.sin(time * 2) * 3;
                npc.customData.originalSize = originalSize;
            }
        };
    }

    static createStaticBehavior(): NPCBehavior {
        return {
            update: () => {
                // Do nothing - static NPC
            }
        };
    }
}