import { pbkdf2, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Injectable } from '@nestjs/common';
import { CodeHasherService } from '../../domain/services/code-hasher.service';

const pbkdf2Async = promisify(pbkdf2);

@Injectable()
export class BcryptCodeHasherService implements CodeHasherService {
  private readonly iterations = 120000;
  private readonly keyLength = 32;
  private readonly digest = 'sha256';

  async hash(code: string): Promise<string> {
    const salt = randomBytes(16).toString('hex');
    const derivedKey = await pbkdf2Async(
      code,
      salt,
      this.iterations,
      this.keyLength,
      this.digest,
    );

    return [
      'pbkdf2',
      this.digest,
      this.iterations,
      salt,
      derivedKey.toString('hex'),
    ].join('$');
  }

  async compare(code: string, hash: string): Promise<boolean> {
    const [, digest, iterations, salt, expectedHash] = hash.split('$');
    const derivedKey = await pbkdf2Async(
      code,
      salt,
      Number(iterations),
      Buffer.from(expectedHash, 'hex').length,
      digest,
    );
    const expected = Buffer.from(expectedHash, 'hex');

    return (
      derivedKey.length === expected.length &&
      timingSafeEqual(derivedKey, expected)
    );
  }
}
