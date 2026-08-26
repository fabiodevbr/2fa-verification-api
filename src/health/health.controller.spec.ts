import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(() => {
    controller = new HealthController();
  });

  it('should return service status', () => {
    expect(controller.check()).toEqual({
      status: 'ok',
    });
  });
});
