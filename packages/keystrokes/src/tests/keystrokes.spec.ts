import { describe, it, expect, vi } from 'vitest'
import { Keystrokes } from '../keystrokes'
import { KeyComboEvent, KeyEvent, createTestKeystrokes } from '..'
import {
  BrowserKeyComboEventProps,
  BrowserKeyEventProps,
} from '../browser-bindings'

describe('new Keystrokes(options)', () => {
  it('will automatically release self-releasing keys', () => {
    const keystrokes = createTestKeystrokes({
      selfReleasingKeys: ['meta', 'z'],
    })

    expect(keystrokes.checkKeyCombo('meta > z')).toBe(false)

    keystrokes.press({ key: 'meta' })

    expect(keystrokes.checkKey('meta')).toBe(true)
    expect(keystrokes.checkKeyCombo('meta > z')).toBe(false)

    keystrokes.press({ key: 'z' })

    expect(keystrokes.checkKey('z')).toBe(true)
    expect(keystrokes.checkKeyCombo('meta > z')).toBe(true)

    keystrokes.release({ key: 'meta' })

    expect(keystrokes.checkKey('z')).toBe(false)
    expect(keystrokes.checkKey('meta')).toBe(false)
    expect(keystrokes.checkKeyCombo('meta > z')).toBe(false)
  })

  describe('#bindEnvironment(options)', () => {
    it('accepts a custom focus, blur, key pressed and key released binder', () => {
      const keystrokes = new Keystrokes()

      type EmptyObject = Record<never, never>

      let press: ((event: KeyEvent<EmptyObject, EmptyObject>) => void) | null =
        null
      let release:
        | ((event: KeyEvent<EmptyObject, EmptyObject>) => void)
        | null = null

      const onActive = vi.fn()
      const onInactive = vi.fn()
      const onKeyPressed = vi.fn((p) => (press = p))
      const onKeyReleased = vi.fn((r) => (release = r))

      const aPressed = vi.fn()
      const aReleased = vi.fn()

      // Replaces the default browser binders
      keystrokes.bindEnvironment({
        onActive,
        onInactive,
        onKeyPressed,
        onKeyReleased,
      })

      expect(onActive).toBeCalledTimes(1)
      expect(onActive).toBeCalledWith(expect.any(Function))

      expect(onInactive).toBeCalledTimes(1)
      expect(onInactive).toBeCalledWith(expect.any(Function))

      expect(onKeyPressed).toBeCalledTimes(1)
      expect(onKeyPressed).toBeCalledWith(expect.any(Function))

      expect(onKeyReleased).toBeCalledTimes(1)
      expect(onKeyReleased).toBeCalledWith(expect.any(Function))

      keystrokes.bindKey('a', { onPressed: aPressed, onReleased: aReleased })

      expect(aPressed).toBeCalledTimes(0)
      expect(aReleased).toBeCalledTimes(0)

      press!({ key: 'a' })

      expect(aPressed).toBeCalledTimes(1)
      expect(aReleased).toBeCalledTimes(0)

      release!({ key: 'a' })

      expect(aPressed).toBeCalledTimes(1)
      expect(aReleased).toBeCalledTimes(1)
    })

    it('can setup key remaps', () => {
      const keystrokes = createTestKeystrokes()

      keystrokes.bindEnvironment({
        keyRemap: {
          a: 'b',
          b: 'c',
        },
      })

      const aPressed = vi.fn()
      const bPressed = vi.fn()
      const cPressed = vi.fn()

      keystrokes.bindKey('a', aPressed)
      keystrokes.bindKey('b', bPressed)
      keystrokes.bindKey('c', cPressed)

      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: 'b' })
      keystrokes.press({ key: 'c' })

      expect(aPressed).toBeCalledTimes(0)
      expect(bPressed).toBeCalledTimes(1)
      expect(cPressed).toBeCalledTimes(2)
    })
  })

  describe('#bindKey(keyCombo, handler)', () => {
    it('accepts a key and handler which is executed repeatedly while the key is pressed', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = vi.fn()
      const handler2 = vi.fn()
      keystrokes.bindKey('a', handler1)
      keystrokes.bindKey('a', handler2)

      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: 'a' })

      expect(handler1).toBeCalledTimes(2)
      expect(handler2).toBeCalledTimes(2)
    })

    it('accepts a key and handler object containing handlers called appropriately while the key is pressed or released', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
        onReleased: vi.fn(),
      }
      const handler2 = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
        onReleased: vi.fn(),
      }
      keystrokes.bindKey('a', handler1)
      keystrokes.bindKey('a', handler2)

      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: 'a' })
      keystrokes.release({ key: 'a' })

      expect(handler1.onPressed).toBeCalledTimes(1)
      expect(handler1.onPressedWithRepeat).toBeCalledTimes(2)
      expect(handler1.onReleased).toBeCalledTimes(1)
      expect(handler2.onPressed).toBeCalledTimes(1)
      expect(handler2.onPressedWithRepeat).toBeCalledTimes(2)
      expect(handler2.onReleased).toBeCalledTimes(1)
    })

    it('allows binding several keyCombos at the same time', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = vi.fn()
      const handler2 = vi.fn()
      keystrokes.bindKey(['a', 'b'], handler1)
      keystrokes.bindKey(['a'], handler2)

      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: 'b' })

      expect(handler1).toBeCalledTimes(2)
      expect(handler2).toBeCalledTimes(1)
    })

    it('accepts a key and handler which is executed repeatedly while the key is pressed when using aliases', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = vi.fn()
      const handler2 = vi.fn()
      keystrokes.bindKey('@keya', handler1)
      keystrokes.bindKey('@keya', handler2)

      keystrokes.press({ key: 'a', aliases: ['@keya'] })
      keystrokes.press({ key: 'a', aliases: ['@keya'] })

      expect(handler1).toBeCalledTimes(2)
      expect(handler2).toBeCalledTimes(2)
    })
  })

  describe('#unbindKey(keyCombo, handler?)', () => {
    it('will remove a handler function for a given key, preventing it from being called', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = vi.fn()
      const handler2 = vi.fn()
      keystrokes.bindKey('a', handler1)
      keystrokes.bindKey('a', handler2)

      keystrokes.press({ key: 'a' })

      keystrokes.unbindKey('a', handler1)

      keystrokes.press({ key: 'a' })

      expect(handler1).toBeCalledTimes(1)
      expect(handler2).toBeCalledTimes(2)
    })

    it('will remove all handler functions for a given key if no handler is given', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = vi.fn()
      const handler2 = vi.fn()
      keystrokes.bindKey('a', handler1)
      keystrokes.bindKey('a', handler2)

      keystrokes.press({ key: 'a' })

      keystrokes.unbindKey('a')

      keystrokes.press({ key: 'a' })

      expect(handler1).toBeCalledTimes(1)
      expect(handler2).toBeCalledTimes(1)
    })

    it('will remove a handler object for a given key, preventing it from being called', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
      }
      const handler2 = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
      }
      keystrokes.bindKey('a', handler1)
      keystrokes.bindKey('a', handler2)

      keystrokes.press({ key: 'a' })

      keystrokes.unbindKey('a', handler1)

      keystrokes.press({ key: 'a' })

      expect(handler1.onPressed).toBeCalledTimes(1)
      expect(handler1.onPressedWithRepeat).toBeCalledTimes(1)
      expect(handler2.onPressed).toBeCalledTimes(1)
      expect(handler2.onPressedWithRepeat).toBeCalledTimes(2)
    })

    it('will remove all handler objects for a key if no handler is given', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
      }
      const handler2 = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
      }
      keystrokes.bindKey('a', handler1)
      keystrokes.bindKey('a', handler2)

      keystrokes.press({ key: 'a' })

      keystrokes.unbindKey('a')

      keystrokes.press({ key: 'a' })

      expect(handler1.onPressed).toBeCalledTimes(1)
      expect(handler1.onPressedWithRepeat).toBeCalledTimes(1)
      expect(handler2.onPressed).toBeCalledTimes(1)
      expect(handler2.onPressedWithRepeat).toBeCalledTimes(1)
    })

    it('allows unbinding several keyCombos at the same time', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = vi.fn()
      const handler2 = vi.fn()
      keystrokes.bindKey(['a', 'b'], handler1)
      keystrokes.bindKey(['a'], handler2)

      keystrokes.press({ key: 'a' })

      keystrokes.unbindKey(['a'], handler1)

      keystrokes.press({ key: 'a' })

      expect(handler1).toBeCalledTimes(1)
      expect(handler2).toBeCalledTimes(2)
    })
  })

  describe('#bindKeyCombo(keyCombo, handler)', () => {
    it('accepts a key combo and when that combo is satisfied the given handler is executed', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
        onReleased: vi.fn(),
      }
      const handler2 = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
        onReleased: vi.fn(),
      }
      keystrokes.bindKeyCombo('a,b>c+d', handler1)
      keystrokes.bindKeyCombo('a,b>c+d', handler2)

      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: 'a' })
      keystrokes.release({ key: 'a' })

      keystrokes.press({ key: 'b' })
      keystrokes.press({ key: 'b' })
      keystrokes.press({ key: 'd' })
      keystrokes.press({ key: 'd' })
      keystrokes.press({ key: 'c' })
      keystrokes.press({ key: 'c' })
      keystrokes.release({ key: 'b' })
      keystrokes.release({ key: 'c' })
      keystrokes.release({ key: 'd' })

      expect(handler1.onPressed).toBeCalledTimes(1)
      expect(handler1.onPressedWithRepeat).toBeCalledTimes(2)
      expect(handler1.onReleased).toBeCalledTimes(1)
      expect(handler2.onPressed).toBeCalledTimes(1)
      expect(handler2.onPressedWithRepeat).toBeCalledTimes(2)
      expect(handler2.onReleased).toBeCalledTimes(1)

      expect(handler1.onPressed).toBeCalledWith(
        expect.objectContaining({
          finalKeyEvent: expect.objectContaining({ key: 'c' }),
          keyCombo: 'a,b>c+d',
          keyEvents: expect.arrayContaining([
            expect.objectContaining({ key: 'a' }),
            expect.objectContaining({ key: 'b' }),
            expect.objectContaining({ key: 'c' }),
            expect.objectContaining({ key: 'd' }),
          ]),
        }),
      )
    })

    it('will not trigger a key combo handler if the keys are pressed in the wrong order', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
        onReleased: vi.fn(),
      }
      const handler2 = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
        onReleased: vi.fn(),
      }
      keystrokes.bindKeyCombo('a,b>c,d', handler1)
      keystrokes.bindKeyCombo('a,b>c,d', handler2)

      keystrokes.press({ key: 'd' })
      keystrokes.press({ key: 'd' })
      keystrokes.release({ key: 'd' })

      keystrokes.press({ key: 'b' })
      keystrokes.press({ key: 'c' })
      keystrokes.release({ key: 'c' })
      keystrokes.release({ key: 'b' })

      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: 'a' })
      keystrokes.release({ key: 'a' })

      expect(handler1.onPressed).toBeCalledTimes(0)
      expect(handler1.onPressedWithRepeat).toBeCalledTimes(0)
      expect(handler1.onReleased).toBeCalledTimes(0)
      expect(handler2.onPressed).toBeCalledTimes(0)
      expect(handler2.onPressedWithRepeat).toBeCalledTimes(0)
      expect(handler2.onReleased).toBeCalledTimes(0)
    })

    it('provides all key events invoked while the combo was being satisfied', () => {
      const keystrokes = createTestKeystrokes()

      const handler = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
        onReleased: vi.fn(),
      }
      keystrokes.bindKeyCombo('a,b>c+d', handler)

      keystrokes.press({ key: 'a' })
      keystrokes.release({ key: 'a' })
      keystrokes.press({ key: 'b' })
      keystrokes.press({ key: 'd' })
      keystrokes.press({ key: 'c' })
      keystrokes.release({ key: 'b' })
      keystrokes.release({ key: 'c' })
      keystrokes.release({ key: 'd' })

      const event = handler.onPressed.mock.calls[0][0] as KeyComboEvent<
        KeyboardEvent,
        BrowserKeyEventProps,
        BrowserKeyComboEventProps
      >

      expect(event.keyEvents).toBeTruthy()
      expect(event.keyEvents.length).toBe(4)
      expect(event.keyEvents.some((e) => e.key === 'a')).toBe(true)
      expect(event.keyEvents.some((e) => e.key === 'b')).toBe(true)
      expect(event.keyEvents.some((e) => e.key === 'c')).toBe(true)
      expect(event.keyEvents.some((e) => e.key === 'd')).toBe(true)
    })

    it('provides the final key event that invoked in order to satisfy the combo', () => {
      const keystrokes = createTestKeystrokes()

      const handler = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
        onReleased: vi.fn(),
      }
      keystrokes.bindKeyCombo('a,b>c+d', handler)

      keystrokes.press({ key: 'a' })
      keystrokes.release({ key: 'a' })
      keystrokes.press({ key: 'b' })
      keystrokes.press({ key: 'd' })
      keystrokes.press({ key: 'c' })
      keystrokes.release({ key: 'b' })
      keystrokes.release({ key: 'c' })
      keystrokes.release({ key: 'd' })

      const event = handler.onPressed.mock.calls[0][0] as KeyComboEvent<
        KeyboardEvent,
        BrowserKeyEventProps,
        BrowserKeyComboEventProps
      >

      expect(event.finalKeyEvent).toBeTruthy()
      expect(event.finalKeyEvent.key).toBe('c')
    })

    it('correctly handles combos with the shift key', () => {
      const keystrokes = createTestKeystrokes()

      const handler = {
        onPressed: vi.fn(),
        onReleased: vi.fn(),
      }
      keystrokes.bindKeyCombo('shift>s', handler)

      keystrokes.press({ key: 'shift' })
      keystrokes.press({ key: 'S' })

      expect(handler.onPressed).toBeCalledTimes(1)

      keystrokes.release({ key: 'S' })

      expect(handler.onReleased).toBeCalledTimes(1)
    })

    it('cancels a combo if an unexpected character is pressed before starting next sequence', () => {
      const keystrokes = createTestKeystrokes()

      const handler = {
        onPressed: vi.fn(),
        onReleased: vi.fn(),
      }
      keystrokes.bindKeyCombo('a>b,c>d', handler)

      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: 'b' })
      keystrokes.release({ key: 'a' })
      keystrokes.release({ key: 'b' })

      keystrokes.press({ key: 'x' })
      keystrokes.release({ key: 'x' })

      keystrokes.press({ key: 'c' })
      keystrokes.press({ key: 'd' })
      keystrokes.release({ key: 'c' })
      keystrokes.release({ key: 'd' })

      expect(handler.onPressed).toBeCalledTimes(0)
      expect(handler.onReleased).toBeCalledTimes(0)
    })

    it('will correctly handle escaped characters', () => {
      const keystrokes = createTestKeystrokes()

      const handler = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
        onReleased: vi.fn(),
      }
      keystrokes.bindKeyCombo('a + \\+', handler)

      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: '+' })
      keystrokes.release({ key: 'a' })
      keystrokes.release({ key: '+' })

      expect(handler.onPressed).toBeCalledTimes(1)
    })

    it('accepts a key combo made up of aliases and when that combo is satisfied the given handler is executed', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
        onReleased: vi.fn(),
      }
      const handler2 = {
        onPressed: vi.fn(),
        onPressedWithRepeat: vi.fn(),
        onReleased: vi.fn(),
      }
      keystrokes.bindKeyCombo('@keya,@keyb>@keyc+@keyd', handler1)
      keystrokes.bindKeyCombo('@keya,@keyb>@keyc+@keyd', handler2)

      keystrokes.press({ key: 'a', aliases: ['@keya'] })
      keystrokes.press({ key: 'a', aliases: ['@keya'] })
      keystrokes.release({ key: 'a', aliases: ['@keya'] })

      keystrokes.press({ key: 'b', aliases: ['@keyb'] })
      keystrokes.press({ key: 'b', aliases: ['@keyb'] })
      keystrokes.press({ key: 'd', aliases: ['@keyd'] })
      keystrokes.press({ key: 'd', aliases: ['@keyd'] })
      keystrokes.press({ key: 'c', aliases: ['@keyc'] })
      keystrokes.press({ key: 'c', aliases: ['@keyc'] })
      keystrokes.release({ key: 'b', aliases: ['@keyb'] })
      keystrokes.release({ key: 'c', aliases: ['@keyc'] })
      keystrokes.release({ key: 'd', aliases: ['@keyd'] })

      expect(handler1.onPressed).toBeCalledTimes(1)
      expect(handler1.onPressedWithRepeat).toBeCalledTimes(2)
      expect(handler1.onReleased).toBeCalledTimes(1)
      expect(handler2.onPressed).toBeCalledTimes(1)
      expect(handler2.onPressedWithRepeat).toBeCalledTimes(2)
      expect(handler2.onReleased).toBeCalledTimes(1)

      expect(handler1.onPressed).toBeCalledWith(
        expect.objectContaining({
          finalKeyEvent: expect.objectContaining({ key: 'c' }),
          keyCombo: '@keya,@keyb>@keyc+@keyd',
          keyEvents: expect.arrayContaining([
            expect.objectContaining({ key: 'a' }),
            expect.objectContaining({ key: 'b' }),
            expect.objectContaining({ key: 'c' }),
            expect.objectContaining({ key: 'd' }),
          ]),
        }),
      )
    })
  })

  describe('#unbindKeyCombo(keyCombo, handler?)', () => {
    it('remove a handler for a given key combo', () => {
      const keystrokes = createTestKeystrokes()

      const handler1 = vi.fn()
      const handler2 = vi.fn()
      keystrokes.bindKeyCombo('a>b', handler1)
      keystrokes.bindKeyCombo('a>b', handler2)

      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: 'b' })
      keystrokes.press({ key: 'b' })

      keystrokes.unbindKeyCombo('a>b', handler2)

      keystrokes.press({ key: 'b' })

      expect(handler1).toBeCalledTimes(3)
      expect(handler2).toBeCalledTimes(2)
    })
  })

  describe('#checkKey(key)', () => {
    it('will return a boolean indicating if a key is pressed', () => {
      const keystrokes = createTestKeystrokes()

      expect(keystrokes.checkKey('a')).toBe(false)
      expect(keystrokes.checkKey('ArrowRight')).toBe(false)

      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: 'ArrowRight' })

      expect(keystrokes.checkKey('a')).toBe(true)
      expect(keystrokes.checkKey('ArrowRight')).toBe(true)

      keystrokes.release({ key: 'a' })
      keystrokes.release({ key: 'ArrowRight' })

      expect(keystrokes.checkKey('a')).toBe(false)
      expect(keystrokes.checkKey('ArrowRight')).toBe(false)
    })

    it('will return a boolean indicating if a key is pressed when using aliases', () => {
      const keystrokes = createTestKeystrokes()

      expect(keystrokes.checkKey('@keya')).toBe(false)

      keystrokes.press({ key: 'a', aliases: ['@keya'] })
      keystrokes.press({ key: 'a', aliases: ['@keya'] })

      expect(keystrokes.checkKey('@keya')).toBe(true)

      keystrokes.release({ key: 'a', aliases: ['@keya'] })

      expect(keystrokes.checkKey('@keya')).toBe(false)
    })
  })

  describe('#checkKeyCombo(keyCombo)', () => {
    it('will return a boolean indicating if a key combo is pressed and a partial key combo state array containing the pressed keys', () => {
      const keystrokes = createTestKeystrokes()

      expect(keystrokes.checkKeyCombo('a>b')).toBe(false)

      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: 'b' })

      expect(keystrokes.checkKeyCombo('a>b')).toBe(true)

      keystrokes.release({ key: 'a' })

      expect(keystrokes.checkKeyCombo('a>b')).toBe(false)
    })
  })

  describe('#checkKeyComboSequenceIndex(keyCombo)', () => {
    it('will return the index of the last active key combo sequence', () => {
      const keystrokes = createTestKeystrokes()

      const keyCombo = 'a>b,c+d,e,f>g'

      expect(keystrokes.checkKeyComboSequenceIndex(keyCombo)).toBe(0)

      keystrokes.press({ key: 'a' })
      keystrokes.press({ key: 'b' })

      expect(keystrokes.checkKeyComboSequenceIndex(keyCombo)).toBe(0)

      keystrokes.release({ key: 'a' })
      keystrokes.release({ key: 'b' })

      expect(keystrokes.checkKeyComboSequenceIndex(keyCombo)).toBe(1)

      keystrokes.press({ key: 'd' })
      keystrokes.press({ key: 'c' })

      expect(keystrokes.checkKeyComboSequenceIndex(keyCombo)).toBe(1)

      keystrokes.release({ key: 'c' })
      keystrokes.release({ key: 'd' })

      expect(keystrokes.checkKeyComboSequenceIndex(keyCombo)).toBe(2)

      keystrokes.press({ key: 'e' })

      expect(keystrokes.checkKeyComboSequenceIndex(keyCombo)).toBe(2)

      keystrokes.release({ key: 'e' })

      expect(keystrokes.checkKeyComboSequenceIndex(keyCombo)).toBe(3)

      keystrokes.press({ key: 'f' })
      keystrokes.press({ key: 'g' })

      expect(keystrokes.checkKeyComboSequenceIndex(keyCombo)).toBe(4)

      keystrokes.release({ key: 'f' })
      keystrokes.release({ key: 'g' })

      expect(keystrokes.checkKeyComboSequenceIndex(keyCombo)).toBe(0)
    })
  })
})

// See the "differences from upstream" section of the readme.
describe('/stale key state/', () => {
  // Builds an event the way the browser bindings do: `identity` is the physical
  // key (event.code) and `key` is the label, which changes with modifier state.
  const ev = (key: string, code: string) =>
    ({ key, aliases: [`@${code}`], identity: code }) as any

  describe('key identity', () => {
    it('leaves no phantom key when keydown and keyup report different keys', () => {
      const keystrokes = createTestKeystrokes()
      const bPressed = vi.fn()
      keystrokes.bindKeyCombo('b', { onPressed: bPressed })

      // Typing "?" and releasing shift before the slash key: the keydown reports
      // "?" while the keyup reports "/".
      keystrokes.press(ev('shift', 'ShiftLeft'))
      keystrokes.press(ev('?', 'Slash'))
      keystrokes.release(ev('shift', 'ShiftLeft'))
      keystrokes.release(ev('/', 'Slash'))

      expect(keystrokes.pressedKeys).toEqual([])

      // A phantom key parked at the head of the active key presses would stop
      // every single key combo from matching, for the rest of the session.
      keystrokes.press(ev('b', 'KeyB'))
      expect(bPressed).toBeCalledTimes(1)
    })

    it('releases a dead key whose keyup reports the composed character', () => {
      const keystrokes = createTestKeystrokes()

      // macOS option+e reports "Dead" on keydown and "e" on keyup.
      keystrokes.press(ev('Dead', 'KeyE'))
      keystrokes.release(ev('e', 'KeyE'))

      expect(keystrokes.pressedKeys).toEqual([])
    })

    it('replaces rather than duplicates state when the key label changes mid press', () => {
      const keystrokes = createTestKeystrokes()

      keystrokes.press(ev('?', 'Slash'))
      keystrokes.press(ev('/', 'Slash'))

      expect(keystrokes.pressedKeys).toEqual(['/'])

      keystrokes.release(ev('/', 'Slash'))

      expect(keystrokes.pressedKeys).toEqual([])
    })

    // https://github.com/RobertWHurst/Keystrokes/issues/64
    it('ignores a keydown carrying no key rather than throwing', () => {
      const keystrokes = createTestKeystrokes()

      expect(() => keystrokes.press({ identity: 'KeyB' } as any)).not.toThrow()
      expect(keystrokes.pressedKeys).toEqual([])
    })

    // The obvious fix for the issue above — bailing out of both handlers — would
    // strand the key here, which is the phantom bug all over again.
    it('still releases a key when the keyup carries no key', () => {
      const keystrokes = createTestKeystrokes()

      keystrokes.press(ev('b', 'KeyB'))
      expect(() =>
        keystrokes.release({ identity: 'KeyB' } as any),
      ).not.toThrow()

      expect(keystrokes.pressedKeys).toEqual([])
    })
  })

  describe('longest combo wins', () => {
    const bindChordAndPlainKey = () => {
      const keystrokes = createTestKeystrokes()
      const chordPressed = vi.fn()
      const chordReleased = vi.fn()
      const plainPressed = vi.fn()
      keystrokes.bindKeyCombo('control + k, b', {
        onPressed: chordPressed,
        onReleased: chordReleased,
      })
      keystrokes.bindKeyCombo('b', { onPressed: plainPressed })
      return { keystrokes, chordPressed, chordReleased, plainPressed }
    }

    const typeChord = (
      keystrokes: ReturnType<typeof bindChordAndPlainKey>['keystrokes'],
    ) => {
      keystrokes.press(ev('control', 'ControlLeft'))
      keystrokes.press(ev('k', 'KeyK'))
      keystrokes.release(ev('k', 'KeyK'))
      keystrokes.release(ev('control', 'ControlLeft'))
      keystrokes.press(ev('b', 'KeyB'))
    }

    it('suppresses the shorter combo while the longer combo is held', () => {
      const { keystrokes, chordPressed, plainPressed } = bindChordAndPlainKey()

      typeChord(keystrokes)

      expect(chordPressed).toBeCalledTimes(1)
      expect(plainPressed).toBeCalledTimes(0)
    })

    it('stops suppressing the shorter combo once the longer combo is released', () => {
      const { keystrokes, chordReleased, plainPressed } = bindChordAndPlainKey()

      typeChord(keystrokes)
      keystrokes.release(ev('b', 'KeyB'))

      expect(chordReleased).toBeCalledTimes(1)
      expect(keystrokes.checkKeyCombo('control + k, b')).toBe(false)

      keystrokes.press(ev('b', 'KeyB'))
      expect(plainPressed).toBeCalledTimes(1)
    })

    it('recovers when the keyup completing the longer combo is never delivered', () => {
      const { keystrokes, chordReleased, plainPressed } = bindChordAndPlainKey()

      typeChord(keystrokes)
      // The keyup for the final `b` is swallowed by the browser. Without a
      // recovery path the chord stays pressed forever and, because it is longer,
      // permanently suppresses every single key combo.
      keystrokes.releaseAllKeys()

      expect(keystrokes.pressedKeys).toEqual([])
      expect(chordReleased).toBeCalledTimes(1)
      expect(keystrokes.checkKeyCombo('control + k, b')).toBe(false)

      keystrokes.press(ev('b', 'KeyB'))
      expect(plainPressed).toBeCalledTimes(1)
    })
  })

  // scalableminds/webknossos#10456
  describe('combos held at the same time', () => {
    const codes: Record<string, string> = {
      d: 'KeyD',
      f: 'KeyF',
      b: 'KeyB',
      k: 'KeyK',
      arrowleft: 'ArrowLeft',
      arrowup: 'ArrowUp',
      shift: 'ShiftLeft',
      alt: 'AltLeft',
      control: 'ControlLeft',
      meta: 'MetaLeft',
    }

    // Binds a set of combos that overlap the way real shortcuts do, and returns
    // a function that plays a list of steps (`+key` presses, `-key` releases,
    // `*key` is a key repeat of a held key) and reports the handlers that fired,
    // in order.
    const bindShortcuts = () => {
      const keystrokes = createTestKeystrokes()
      const fired: string[] = []
      const combos = [
        'd',
        'f',
        'b',
        'k',
        'arrowleft',
        'arrowup',
        'shift + f',
        'shift + b',
        'shift + arrowleft',
        'alt + arrowleft',
        'control + arrowleft',
        'control + k, b',
      ]
      for (const combo of combos) {
        keystrokes.bindKeyCombo(combo, {
          onPressed: () => fired.push(`+${combo}`),
          onReleased: () => fired.push(`-${combo}`),
        })
      }
      return (...steps: string[]) => {
        for (const step of steps) {
          const key = step.slice(1)
          if (step[0] === '-') keystrokes.release(ev(key, codes[key]))
          else keystrokes.press(ev(key, codes[key]))
        }
        return fired
      }
    }

    it('fires a single key combo while an unrelated key is held', () => {
      const play = bindShortcuts()

      expect(play('+d', '+arrowleft', '-arrowleft', '-d')).toEqual([
        '+d',
        '+arrowleft',
        '-arrowleft',
        '-d',
      ])
    })

    it('keeps the later combo pressed when the earlier key is released first', () => {
      const play = bindShortcuts()

      expect(play('+arrowleft', '+d', '-arrowleft', '-d')).toEqual([
        '+arrowleft',
        '+d',
        '-arrowleft',
        '-d',
      ])
    })

    it('does not press a held combo again when other keys come and go', () => {
      const play = bindShortcuts()

      // Repeated presses are what the browser sends while a key is held.
      expect(
        play('+d', '+d', '+arrowleft', '+arrowleft', '-arrowleft', '+d', '-d'),
      ).toEqual(['+d', '+arrowleft', '-arrowleft', '-d'])
    })

    it('fires three independent combos held together', () => {
      const play = bindShortcuts()

      expect(play('+d', '+arrowleft', '+arrowup')).toEqual([
        '+d',
        '+arrowleft',
        '+arrowup',
      ])
    })

    it('no longer lets a stranded key block unrelated combos', () => {
      const play = bindShortcuts()

      // The keyup for `d` is swallowed by the browser.
      expect(play('+d', '+b', '-b', '+arrowleft', '-arrowleft')).toEqual([
        '+d',
        '+b',
        '-b',
        '+arrowleft',
        '-arrowleft',
      ])
    })

    it('prefers the combo matching more of the held keys', () => {
      expect(bindShortcuts()('+shift', '+f', '-f', '-shift')).toEqual([
        '+shift + f',
        '-shift + f',
      ])
      expect(bindShortcuts()('+alt', '+arrowleft', '-arrowleft')).toEqual([
        '+alt + arrowleft',
        '-alt + arrowleft',
      ])
    })

    it('prefers the more specific combo next to an unrelated held key', () => {
      const play = bindShortcuts()

      expect(
        play('+d', '+shift', '+arrowleft', '-arrowleft', '-shift', '-d'),
      ).toEqual(['+d', '+shift + arrowleft', '-shift + arrowleft', '-d'])
    })

    it('does not fire a single key combo for a key that advances a longer combo', () => {
      const play = bindShortcuts()

      // `k` completes the first sequence of `control + k, b`.
      expect(play('+control', '+k', '-k', '-control', '+b', '-b')).toEqual([
        '+control + k, b',
        '-control + k, b',
      ])
    })

    // A held letter keeps repeating on macOS after shift is pressed, and those
    // repeats go to `shift + f`. The `f` combo must still be released, or a
    // consumer that runs a loop while `f` is held never stops it.
    it('releases a combo when later key repeats went to a more specific combo', () => {
      expect(bindShortcuts()('+f', '+shift', '*f', '-f', '-shift')).toEqual([
        '+f',
        '+shift + f',
        '-f',
        '-shift + f',
      ])
      expect(
        bindShortcuts()(
          '+arrowleft',
          '+alt',
          '*arrowleft',
          '-arrowleft',
          '-alt',
        ),
      ).toEqual([
        '+arrowleft',
        '+alt + arrowleft',
        '-arrowleft',
        '-alt + arrowleft',
      ])
      expect(
        bindShortcuts()(
          '+arrowleft',
          '+control',
          '*arrowleft',
          '-control',
          '-arrowleft',
        ),
      ).toEqual([
        '+arrowleft',
        '+control + arrowleft',
        '-control + arrowleft',
        '-arrowleft',
      ])
    })

    it('falls back to the plain key once the modifier is released first', () => {
      expect(bindShortcuts()('+shift', '+f', '-shift', '*f', '-f')).toEqual([
        '+shift + f',
        '+f',
        '-shift + f',
        '-f',
      ])
    })

    it('completes a sequence when the next key goes down before the previous one is up', () => {
      expect(
        bindShortcuts()('+control', '+k', '-control', '+b', '-k', '-b'),
      ).toEqual(['+control + k, b', '-control + k, b'])
      // control + k, control + b without letting go of control
      expect(
        bindShortcuts()('+control', '+k', '-k', '+b', '-b', '-control'),
      ).toEqual(['+control + k, b', '-control + k, b'])
    })

    it('abandons a sequence when another key is typed in between', () => {
      expect(
        bindShortcuts()('+control', '+k', '-k', '-control', '+d', '-d', '+b'),
      ).toEqual(['+d', '-d', '+b'])
    })

    it('lets a shorter combo that matches more held keys win over a longer sequence', () => {
      expect(
        bindShortcuts()(
          '+control',
          '+k',
          '-k',
          '-control',
          '+shift',
          '+b',
          '-b',
          '-shift',
        ),
      ).toEqual(['+shift + b', '-shift + b'])
    })

    it('does not fire a key as part of a modifier shortcut it does not name', () => {
      expect(bindShortcuts()('+meta', '+f', '-f', '-meta')).toEqual([])
      expect(bindShortcuts()('+control', '+d', '-d', '-control')).toEqual([])
      expect(bindShortcuts()('+alt', '+f', '-f', '-alt')).toEqual([])
      // Shift is not a blocking modifier.
      expect(bindShortcuts()('+shift', '+d', '-d', '-shift')).toEqual([
        '+d',
        '-d',
      ])
    })

    it('still releases a key when a modifier goes down while it is held', () => {
      expect(bindShortcuts()('+f', '+control', '*f', '-control', '-f')).toEqual(
        ['+f', '-f'],
      )
    })

    it('reports a watched combo by its held keys, without competing', () => {
      const keystrokes = createTestKeystrokes()
      keystrokes.bindKeyCombo('shift + f', () => {})
      keystrokes.press(ev('shift', 'ShiftLeft'))
      keystrokes.press(ev('f', 'KeyF'))
      expect(keystrokes.checkKeyCombo('f')).toBe(true)
      expect(keystrokes.checkKeyCombo('shift')).toBe(true)
      expect(keystrokes.checkKeyCombo('shift + f')).toBe(true)
      keystrokes.press(ev('control', 'ControlLeft'))
      expect(keystrokes.checkKeyCombo('f')).toBe(false)
    })

    it('does not let a combo that lost without firing win later', () => {
      const keystrokes = createTestKeystrokes()
      const fired: string[] = []
      for (const combo of ['a', 'a, b', 'shift + b']) {
        keystrokes.bindKeyCombo(combo, {
          onPressed: () => fired.push(`+${combo}`),
          onReleased: () => fired.push(`-${combo}`),
        })
      }
      const play = (...steps: string[]) => {
        for (const step of steps) {
          const key = step.slice(1)
          const code = key === 'shift' ? 'ShiftLeft' : `Key${key.toUpperCase()}`
          if (step[0] === '-') keystrokes.release(ev(key, code))
          else keystrokes.press(ev(key, code))
        }
      }
      play('+a', '-a', '+shift', '+b', '-b', '-shift', '+a', '-a', '+a', '-a')
      expect(fired).toEqual([
        '+a',
        '-a',
        '+shift + b',
        '-shift + b',
        '+a',
        '-a',
        '+a',
        '-a',
      ])
    })

    it('does not complete a sequence with a key pressed before it began', () => {
      // `b` went down while `control + k` was still held, so it belongs to
      // neither: the plain `b` is blocked by control, and the sequence does not
      // complete on the repeats of `b`.
      expect(
        bindShortcuts()('+control', '+k', '+b', '-k', '-control', '*b', '-b'),
      ).toEqual(['+b', '-b'])
    })

    it('keeps waiting for the next sequence when a key held from before goes up', () => {
      expect(
        bindShortcuts()(
          '+d',
          '+control',
          '+k',
          '-k',
          '-control',
          '-d',
          '+b',
          '-b',
        ),
      ).toEqual(['+d', '-d', '+control + k, b', '-control + k, b'])
    })

    it('lets control be pressed again between the sequences', () => {
      expect(
        bindShortcuts()(
          '+control',
          '+k',
          '-k',
          '-control',
          '+control',
          '+b',
          '-b',
          '-control',
        ),
      ).toEqual(['+control + k, b', '-control + k, b'])
    })

    it('keeps a watched combo pressed when an unrelated key is released', () => {
      const keystrokes = createTestKeystrokes()
      keystrokes.press(ev('d', 'KeyD'))
      keystrokes.press(ev('arrowleft', 'ArrowLeft'))
      expect(keystrokes.checkKeyCombo('d')).toBe(true)
      keystrokes.release(ev('arrowleft', 'ArrowLeft'))
      expect(keystrokes.checkKeyCombo('d')).toBe(true)
      expect(keystrokes.checkKeyCombo('d')).toBe(true)
    })
  })

  describe('#releaseAllKeys()', () => {
    it('releases keys that are genuinely held', () => {
      const keystrokes = createTestKeystrokes()
      const released = vi.fn()
      keystrokes.bindKeyCombo('b', { onReleased: released })

      keystrokes.press(ev('b', 'KeyB'))
      keystrokes.releaseAllKeys()

      expect(keystrokes.pressedKeys).toEqual([])
      expect(released).toBeCalledTimes(1)
    })

    it('resets a combo left part way through its sequence', () => {
      const keystrokes = createTestKeystrokes()
      const chordPressed = vi.fn()
      const plainPressed = vi.fn()
      keystrokes.bindKeyCombo('control + k, m', { onPressed: chordPressed })
      keystrokes.bindKeyCombo('m', { onPressed: plainPressed })

      keystrokes.press(ev('control', 'ControlLeft'))
      keystrokes.press(ev('k', 'KeyK'))
      keystrokes.release(ev('k', 'KeyK'))
      keystrokes.release(ev('control', 'ControlLeft'))
      keystrokes.releaseAllKeys()

      keystrokes.press(ev('m', 'KeyM'))

      expect(chordPressed).toBeCalledTimes(0)
      expect(plainPressed).toBeCalledTimes(1)
    })
  })

  describe('partially typed combos', () => {
    const setup = () => {
      const keystrokes = createTestKeystrokes()
      const chordPressed = vi.fn()
      const plainPressed = vi.fn()
      keystrokes.bindKeyCombo('control + k, m', { onPressed: chordPressed })
      keystrokes.bindKeyCombo('m', { onPressed: plainPressed })
      keystrokes.press(ev('control', 'ControlLeft'))
      keystrokes.press(ev('k', 'KeyK'))
      keystrokes.release(ev('k', 'KeyK'))
      keystrokes.release(ev('control', 'ControlLeft'))
      return { keystrokes, chordPressed, plainPressed }
    }

    it('completes the combo within the sequence timeout', () => {
      vi.useFakeTimers()
      try {
        const { keystrokes, chordPressed, plainPressed } = setup()

        keystrokes.press(ev('m', 'KeyM'))

        expect(chordPressed).toBeCalledTimes(1)
        expect(plainPressed).toBeCalledTimes(0)
      } finally {
        vi.useRealTimers()
      }
    })

    it('expires the combo once the sequence timeout has passed', () => {
      vi.useFakeTimers()
      try {
        const { keystrokes, chordPressed, plainPressed } = setup()

        vi.advanceTimersByTime(keystrokes.sequenceTimeout + 1)
        keystrokes.press(ev('m', 'KeyM'))

        // Otherwise a stray control+k swallows whichever single key is pressed
        // next, however many minutes later that happens to be.
        expect(chordPressed).toBeCalledTimes(0)
        expect(plainPressed).toBeCalledTimes(1)
      } finally {
        vi.useRealTimers()
      }
    })
  })
})
