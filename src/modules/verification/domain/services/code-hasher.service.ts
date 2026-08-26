export abstract class CodeHasherService {
  abstract hash(code: string): Promise<string>;

  abstract compare(code: string, hash: string): Promise<boolean>;
}
