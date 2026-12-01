import type { KeyEvent, Handler } from './handler-state';
import { KeyPress, KeyComboEventMapper } from './keystrokes';
export type KeyComboEvent<OriginalEvent, KeyEventProps, KeyComboEventProps> = KeyComboEventProps & {
    keyCombo: string;
    keyEvents: KeyEvent<OriginalEvent, KeyEventProps>[];
    finalKeyEvent: KeyEvent<OriginalEvent, KeyEventProps>;
};
export declare class KeyComboState<OriginalEvent, KeyEventProps, KeyComboEventProps> {
    private static _parseCache;
    private static _normalizationCache;
    static parseKeyCombo(keyComboStr: string): string[][][];
    static stringifyKeyCombo(keyCombo: string[][][]): string;
    static normalizeKeyCombo(keyComboStr: string): string;
    get isPressed(): boolean;
    get sequenceIndex(): number;
    get sequenceLength(): number;
    private _normalizedKeyCombo;
    private _parsedKeyCombo;
    private _handlerState;
    private _keyComboEventMapper;
    private _movingToNextSequenceAt;
    private _sequenceIndex;
    private _sequenceAdvancedAt;
    private _unitIndex;
    private _lastActiveKeyPresses;
    private _lastActiveKeyCount;
    private _isPressedWithFinalUnit;
    private _matchedKeyPresses;
    constructor(keyCombo: string, keyComboEventMapper: KeyComboEventMapper<OriginalEvent, KeyEventProps, KeyComboEventProps>, handler?: Handler<KeyComboEvent<OriginalEvent, KeyEventProps, KeyComboEventProps>>);
    /**
     * Releases the combo if it is pressed and abandons any progress through its
     * sequence.
     *
     * Both halves matter. A combo waiting part way through its sequence — "control
     * + k" typed but not yet completed — is armed without being pressed, so nothing
     * in the normal release path touches it, and it would otherwise swallow whatever
     * key is pressed next, however much later.
     */
    forceRelease(event?: KeyEvent<OriginalEvent, KeyEventProps>): void;
    private _resetProgress;
    /**
     * Whether the given held key is part of what this combo currently matches:
     * the combo is pressed, or it completed a sequence and waits for the next one.
     */
    claims(keyPress: KeyPress<OriginalEvent, KeyEventProps>): boolean;
    /** Whether this combo matches all held keys the other one does, and more. */
    isMoreSpecificThan(other: KeyComboState<OriginalEvent, KeyEventProps, KeyComboEventProps>): boolean;
    isOwnHandler(handler: Handler<KeyComboEvent<OriginalEvent, KeyEventProps, KeyComboEventProps>>): boolean;
    executePressed(event: KeyEvent<OriginalEvent, KeyEventProps>): void;
    executeReleased(event: KeyEvent<OriginalEvent, KeyEventProps>): void;
    updateState(activeKeyPresses: KeyPress<OriginalEvent, KeyEventProps>[], sequenceTimeout: number): void;
    _wrapEvent(activeKeyPresses: KeyPress<OriginalEvent, KeyEventProps>[][], finalKeyPress: KeyPress<OriginalEvent, KeyEventProps>): KeyComboEvent<OriginalEvent, KeyEventProps, KeyComboEventProps>;
}
