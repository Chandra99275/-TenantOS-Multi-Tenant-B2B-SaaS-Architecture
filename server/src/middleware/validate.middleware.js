
import { z } from "zod";

// Generic request validation middleware
export const validate = (schema, property = "body") => {
  return async (req, res, next) => {
    try {
      if (!["body", "params", "query"].includes(property)) {
        return res.status(500).json({
          success: false,
          message: "Invalid validation configuration.",
        });
      }

      const validatedData = await schema.parseAsync(req[property]);

      // Store validated data separately.
      // This avoids assigning to Express's read-only query property.
      req.validated = req.validated || {};
      req.validated[property] = validatedData;

      if (property === "body") {
        req.body = validatedData;
      }

      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Request validation failed.",
          errors: error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        });
      }

      next(error);
    }
  };
};

// Common validation schemas
export const schemas = {
  register: z.object({
    firstName: z.string().trim().min(2).max(100),
    lastName: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(255),
    password: z.string().min(8).max(128),
    tenantId: z.string().uuid(),
  }),

  login: z.object({
    email: z.string().trim().email().max(255),
    password: z.string().min(1).max(128),
    tenantId: z.string().uuid(),
  }),

  createTenant: z.object({
    name: z.string().trim().min(2).max(150),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    domain: z.string().trim().max(255).optional(),
  }),

  createUser: z.object({
    firstName: z.string().trim().min(2).max(100),
    lastName: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(255),
    password: z.string().min(8).max(128),
  }),

  pagination: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
};

// Validate UUID route parameters
export const validateUUID = (parameter = "id") => {
  const schema = z.object({
    [parameter]: z.string().uuid(),
  });

  return validate(schema, "params");
};

export default validate;
