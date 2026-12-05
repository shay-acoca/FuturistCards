const Joi = require('joi');
const options = require('../data/card-options.json');

const optionalText = (max) => Joi.string().trim().max(max).allow('');
const webUrl = Joi.string().trim().max(300).uri({ scheme: ['https', 'http'] }).allow('');
const handle = Joi.string()
  .trim()
  .replace(/^@/, '')
  .pattern(/^[A-Za-z0-9_.-]{1,60}$/)
  .allow('')
  .messages({ 'string.pattern.base': 'Use a handle: letters, digits, dots, dashes or underscores' });

const fullName = Joi.string().trim().min(2).max(80);

function cardSchema({ partial }) {
  return Joi.object({
    template: Joi.string().valid(...options.templates),
    theme: Joi.object({
      accent: Joi.string().pattern(/^#[0-9a-fA-F]{6}$/).messages({ 'string.pattern.base': 'Use a hex colour such as #8ab4ff' }),
      font: Joi.string().valid(...options.fonts),
      layout: Joi.string().valid(...options.layouts),
    }),
    profile: Joi.object({
      fullName: partial ? fullName : fullName.required(),
      title: optionalText(80),
      company: optionalText(80),
      bio: optionalText(280),
      location: optionalText(80),
      avatarUrl: Joi.string().trim().max(500).uri({ scheme: ['https'] }).allow(''),
    })[partial ? 'optional' : 'required'](),
    contact: Joi.object({
      email: Joi.string().trim().max(254).email({ tlds: { allow: false } }).allow(''),
      phone: Joi.string()
        .trim()
        .pattern(/^[+()\d\s.-]{6,24}$/)
        .allow('')
        .messages({ 'string.pattern.base': 'Use digits, spaces and + ( ) . -' }),
      website: webUrl,
    }),
    socials: Joi.object({ linkedin: handle, github: handle, x: handle, instagram: handle }),
    visibility: Joi.string().valid(...options.visibility),
  });
}

const schemas = {
  register: Joi.object({
    name: Joi.string().trim().min(2).max(80).required(),
    email: Joi.string().trim().lowercase().max(254).email({ tlds: { allow: false } }).required(),
    password: Joi.string().min(8).max(128).required(),
  }),
  login: Joi.object({
    email: Joi.string().trim().lowercase().max(254).required(),
    password: Joi.string().min(1).max(128).required(),
  }),
  updateMe: Joi.object({ name: Joi.string().trim().min(2).max(80).required() }),
  createCard: cardSchema({ partial: false }),
  updateCard: cardSchema({ partial: true }).min(1),
  listQuery: Joi.object({
    template: Joi.string().valid(...options.templates),
    q: Joi.string().trim().max(60).allow(''),
  }),
};

function check(schema, input) {
  const { value, error } = schema.validate(input ?? {}, { abortEarly: false, stripUnknown: true });
  if (!error) return { value };
  return {
    problem: {
      message: 'Validation failed',
      errors: error.details.map((d) => ({ field: d.path.join('.'), message: d.message.replace(/"/g, '') })),
    },
  };
}

// Express middleware: replaces req[source] with the validated, trimmed value and drops unknown keys.
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const { value, problem } = check(schema, req[source]);
    if (problem) return res.status(400).json(problem);
    if (source === 'query') req.validQuery = value;
    else req[source] = value;
    return next();
  };
}

module.exports = { schemas, validate, check };
