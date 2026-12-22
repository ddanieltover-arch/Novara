import type { Request, Response, NextFunction } from 'express';
import {
  CreateApplicationInputSchema,
  UpdateApplicationDraftInputSchema,
  CompleteStepInputSchema,
  SimulatedVerificationInputSchema,
  ReviewApplicationInputSchema,
} from '@novara/validation';
import { OnboardingService, onboardingService } from './onboarding.service.ts';
import { getAllMarkets } from './market-registry.ts';
import { ApiResponse } from '@novara/shared';

export class OnboardingController {
  constructor(private readonly service: OnboardingService = onboardingService) {}

  public createApplication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const parsed = CreateApplicationInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: parsed.error.issues.map((i) => i.message).join(', '),
          error: 'ValidationError',
        });
        return;
      }

      const application = await this.service.createOrResumeApplication(req.user.userId, parsed.data);
      const response: ApiResponse<typeof application> = {
        success: true,
        data: application,
        meta: { timestamp: new Date().toISOString() },
      };
      res.status(201).json(response);
    } catch (err) {
      next(err);
    }
  };

  public getMyApplication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const application = await this.service.getMyApplication(req.user.userId);
      const response: ApiResponse<typeof application> = {
        success: true,
        data: application,
        meta: { timestamp: new Date().toISOString() },
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  public getApplicationById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const application = await this.service.getApplicationById(
        req.params.id,
        req.user.userId,
        req.user.role,
      );

      const response: ApiResponse<typeof application> = {
        success: true,
        data: application,
        meta: { timestamp: new Date().toISOString() },
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  public updateDraft = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const parsed = UpdateApplicationDraftInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: parsed.error.issues.map((i) => i.message).join(', '),
          error: 'ValidationError',
        });
        return;
      }

      const application = await this.service.updateDraft(
        req.params.id,
        req.user.userId,
        req.user.role,
        parsed.data,
      );

      const response: ApiResponse<typeof application> = {
        success: true,
        data: application,
        meta: { timestamp: new Date().toISOString() },
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  public completeStep = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const stepName = req.params.step as any;
      const parsed = CompleteStepInputSchema.safeParse(req.body);

      const application = await this.service.completeStep(
        req.params.id,
        req.user.userId,
        req.user.role,
        stepName,
        parsed.success ? parsed.data.stepData : undefined,
      );

      const response: ApiResponse<typeof application> = {
        success: true,
        data: application,
        meta: { timestamp: new Date().toISOString() },
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  public getRequirements = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const app = await this.service.getApplicationById(req.params.id, req.user.userId, req.user.role);
      const response: ApiResponse<{ requirements: typeof app.requirements }> = {
        success: true,
        data: { requirements: app.requirements },
        meta: { timestamp: new Date().toISOString() },
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  public submitApplication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const application = await this.service.submitApplication(
        req.params.id,
        req.user.userId,
        req.user.role,
      );

      const response: ApiResponse<typeof application> = {
        success: true,
        data: application,
        meta: { timestamp: new Date().toISOString() },
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  public getEligibility = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const assessment = await this.service.runEligibility(
        req.params.id,
        req.user.userId,
        req.user.role,
      );

      const response: ApiResponse<typeof assessment> = {
        success: true,
        data: assessment,
        meta: { timestamp: new Date().toISOString() },
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  public processSimulatedVerification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const parsed = SimulatedVerificationInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: parsed.error.issues.map((i) => i.message).join(', '),
          error: 'ValidationError',
        });
        return;
      }

      const application = await this.service.processSimulatedVerification(
        req.params.id,
        req.user.userId,
        req.user.role,
        parsed.data,
      );

      const response: ApiResponse<typeof application> = {
        success: true,
        data: application,
        meta: { timestamp: new Date().toISOString() },
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  public getApplicationHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const history = await this.service.getApplicationHistory(
        req.params.id,
        req.user.userId,
        req.user.role,
      );

      const response: ApiResponse<{ history: typeof history }> = {
        success: true,
        data: { history },
        meta: { timestamp: new Date().toISOString() },
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  public reviewApplication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const parsed = ReviewApplicationInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: parsed.error.issues.map((i) => i.message).join(', '),
          error: 'ValidationError',
        });
        return;
      }

      const application = await this.service.reviewApplication(
        req.params.id,
        req.user.userId,
        req.user.role,
        parsed.data,
      );

      const response: ApiResponse<typeof application> = {
        success: true,
        data: application,
        meta: { timestamp: new Date().toISOString() },
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  public getMarkets = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const markets = getAllMarkets();
      const response: ApiResponse<typeof markets> = {
        success: true,
        data: markets,
        meta: { timestamp: new Date().toISOString() },
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  };

  public updateMyDraft = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const myApp = await this.service.getMyApplication(req.user.userId);
      const parsed = UpdateApplicationDraftInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: parsed.error.issues.map((i) => i.message).join(', '),
          error: 'ValidationError',
        });
        return;
      }

      const application = await this.service.updateDraft(
        myApp.id,
        req.user.userId,
        req.user.role,
        parsed.data,
      );

      res.status(200).json({
        success: true,
        data: application,
        meta: { timestamp: new Date().toISOString() },
      });
    } catch (err) {
      next(err);
    }
  };

  public completeMyStep = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const myApp = await this.service.getMyApplication(req.user.userId);
      const parsed = CompleteStepInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: parsed.error.issues.map((i) => i.message).join(', '),
          error: 'ValidationError',
        });
        return;
      }

      const application = await this.service.completeStep(
        myApp.id,
        req.user.userId,
        req.user.role,
        req.params.step as any,
        parsed.data.stepData,
      );

      res.status(200).json({
        success: true,
        data: application,
        meta: { timestamp: new Date().toISOString() },
      });
    } catch (err) {
      next(err);
    }
  };

  public processMySimulatedVerification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const myApp = await this.service.getMyApplication(req.user.userId);
      const parsed = SimulatedVerificationInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: parsed.error.issues.map((i) => i.message).join(', '),
          error: 'ValidationError',
        });
        return;
      }

      const result = await this.service.processSimulatedVerification(
        myApp.id,
        req.user.userId,
        req.user.role,
        parsed.data,
      );

      res.status(200).json({
        success: true,
        data: result,
        meta: { timestamp: new Date().toISOString() },
      });
    } catch (err) {
      next(err);
    }
  };

  public getMyEligibility = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const myApp = await this.service.getMyApplication(req.user.userId);
      const eligibility = await this.service.runEligibility(
        myApp.id,
        req.user.userId,
        req.user.role,
      );

      res.status(200).json({
        success: true,
        data: eligibility,
        meta: { timestamp: new Date().toISOString() },
      });
    } catch (err) {
      next(err);
    }
  };

  public submitMyApplication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, statusCode: 401, message: 'Authentication required' });
        return;
      }

      const myApp = await this.service.getMyApplication(req.user.userId);
      const application = await this.service.submitApplication(
        myApp.id,
        req.user.userId,
        req.user.role,
      );

      res.status(200).json({
        success: true,
        data: application,
        meta: { timestamp: new Date().toISOString() },
      });
    } catch (err) {
      next(err);
    }
  };
}
