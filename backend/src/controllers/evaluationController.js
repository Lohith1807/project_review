import { projectService } from '../services/projectService.js';
import { validateEvaluateProjectInput, validateObjectId } from '../validators/projectValidator.js';

export const evaluationController = {
  async evaluate(req, res, next) {
    try {
      const projectId = validateObjectId(req.params.id, 'project ID');
      const payload = validateEvaluateProjectInput(req.body);
      const updated = await projectService.evaluateProject(projectId, payload);
      return res.status(200).json(updated);
    } catch (error) {
      return next(error);
    }
  }
};
