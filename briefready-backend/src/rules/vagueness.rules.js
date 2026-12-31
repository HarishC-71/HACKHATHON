'use strict';

const term = (key, source, title, question, priority = 'low') => ({
  key,
  title,
  question,
  priority,
  pattern: new RegExp(`\\b(?:${source})(?![\\w-])`, 'i'),
});

const VAGUE_TERMS = [
  term('modern', 'modern|contemporary|trendy', 'Design style', 'What does "modern" mean to you? Please describe the preferred style, colours and typography.'),
  term('simple', 'simple|minimal(?:ist(?:ic)?)?|basic', 'Level of simplicity', 'What should be kept simple or basic: the visual design, the features, or both?'),
  term('clean', 'clean|elegant|sleek', 'Visual style', 'What visual style do you mean by "clean" or "elegant"?'),
  term('attractive', 'attractive|beautiful|nice|cool|good[- ]looking|stunning|eye[- ]catching|fancy', 'Visual appeal', 'Which designs do you find attractive, and what do you like about them?'),
  term('professional', 'professional|premium|high[- ]quality|world[- ]class', 'Quality expectation', 'What would make the result feel professional or premium to you?'),
  term('user-friendly', 'user[- ]friendly|intuitive|easy[- ]to[- ](?:use|navigate)|seamless', 'Usability expectation', 'How will we judge that it is easy to use? Which tasks must users complete without help?', 'medium'),
  term('performance', 'fast(?!-)|fast[- ]loading|quick[- ]loading|scalable|robust|reliable', 'Performance expectation', 'What measurable performance or scale is expected (load time, number of users)?', 'medium'),
  term('secure', 'secure|safe', 'Security expectation', 'Which security requirements apply (data types, compliance, access control)?', 'medium'),
  term('cheap', 'cheap|affordable|low[- ]cost', 'Cost expectation', 'What budget range do you consider affordable?', 'medium'),
  term('unspecified', 'etc\\.?|and so on|and more|some (?:features|functionality|stuff)|(?:all )?the usual|features? (?:like that|as needed)|stuff', 'Unspecified features', 'Please list every feature you expect instead of general wording.', 'high'),
];

module.exports = { VAGUE_TERMS };
