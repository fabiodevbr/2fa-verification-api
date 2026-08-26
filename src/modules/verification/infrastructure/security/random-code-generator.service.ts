import { randomInt } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { CodeGeneratorService } from '../../domain/services/code-generator.service';

@Injectable()
export class RandomCodeGeneratorService implements CodeGeneratorService {
  private readonly digits = 6;

  generate(): string {
    const min = 10 ** (this.digits - 1);
    const max = 10 ** this.digits;

    return String(randomInt(min, max));
  }
}
