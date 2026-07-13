export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        message: 'Payload request tidak valid.',
        errors: result.error.flatten(),
      });
      return;
    }
    req.body = result.data;
    next();
  };
}
