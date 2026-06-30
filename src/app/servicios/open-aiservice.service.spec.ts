import { TestBed } from '@angular/core/testing';

import { OpenAIService } from './open-aiservice.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('OpenAIService', () => {
  let service: OpenAIService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [OpenAIService]
    });
    service = TestBed.inject(OpenAIService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
