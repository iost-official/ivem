import { Buffer } from 'buffer'
import Long from "long";

export interface ICodec {
  buffer: Buffer
  pushInt(len: number): ICodec
  pushByte(n: number): ICodec
  pushInt64(n: number | string): ICodec
  pushString(s: string): ICodec
  pushBytes(b: Buffer): ICodec
}

export const createCodec = (): ICodec => {
  const codec: ICodec = {
    buffer: Buffer.alloc(0),

    pushInt(len: number): ICodec {
      const bb = Buffer.alloc(4)
      bb.writeInt32BE(len, 0)
      this.buffer = Buffer.concat([this.buffer, bb])
      return this
    },

    pushByte(n: number): ICodec {
      const bb = Buffer.alloc(1)
      bb.writeUInt8(n, 0)
      this.buffer = Buffer.concat([this.buffer, bb])
      return this
    },

    pushInt64(n: number | string): ICodec {
      let l = Long.fromString(n + "");
      const bb = Buffer.alloc(8)

      bb.writeInt32BE(l.high, 0);
      bb.writeInt32BE(l.low, 4);
      this.buffer = Buffer.concat([this.buffer, bb])
      return this
    },

    pushString(s: string): ICodec {
      const bb = Buffer.from(s)
      this.pushInt(bb.length)
      this.buffer = Buffer.concat([this.buffer, bb])
      return this
    },

    pushBytes(b: Buffer): ICodec {
      this.pushInt(b.length)
      this.buffer = Buffer.concat([this.buffer, b])
      return this
    },
  }

  return codec
}

// Serialize array
export const arrayToBytes = (arr: any[]): Buffer => {
  const codec = createCodec()
  codec.pushInt(arr.length)

  for (const item of arr) {
    if (Buffer.isBuffer(item)) {
      codec.pushBytes(item)
    } else if (typeof item === 'string') {
      codec.pushString(item)
    } else if (typeof item === 'number') {
      if (Number.isInteger(item)) {
        codec.pushInt(item)
      } else {
        throw new Error("Unsupported array element type: non-integer");
      }
    } else {
        throw new Error(`Unsupported array element type: ${typeof item}`);
    }
  }

  return codec.buffer
}

// Serialize Map
export const mapToBytes = (map: Record<string, any>): Buffer => {
  const codec = createCodec()
  const keys = Object.keys(map).sort()

  codec.pushInt(keys.length)

  for (const key of keys) {
    const value = map[key]
    codec.pushString(key)

    if (Buffer.isBuffer(value)) {
      codec.pushBytes(value)
    } else if (typeof value === 'string') {
      codec.pushString(value)
    } else if (typeof value === 'number') {
      codec.pushInt(value)
    } else {
      throw new Error(`Unsupported Map value type: ${typeof value}`);
    }
  }

  return codec.buffer
}
