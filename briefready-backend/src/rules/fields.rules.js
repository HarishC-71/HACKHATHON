'use strict';

/**
 * Project facts that are not features. Each field has:
 *   confirmed: patterns showing a concrete answer was given
 *   unclear:   patterns showing the topic was raised without a concrete answer
 */
const MONTHS = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const NUMBER = '(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve)';
const DATE = `(?:\\d{1,2}(?:st|nd|rd|th)?(?: of)? ${MONTHS}(?:,? \\d{4})?|${MONTHS} \\d{1,2}(?:st|nd|rd|th)?(?:,? \\d{4})?|\\d{4}-\\d{2}-\\d{2}|\\d{1,2}/\\d{1,2}/\\d{2,4}|(?:the )?end of ${MONTHS}(?: \\d{4})?|${MONTHS}(?= \\d{4}\\b))`;
const PEOPLE = '(?:students|parents|children|kids|teachers|professionals|customers|patients|tourists|businesses|small businesses|developers|job seekers|adults|teenagers|seniors|residents|members|donors|volunteers)';
const PARTY = '(?:we|i|the client|client|our (?:team|staff)|you|your team|the (?:developer|agency))';
const CONTENT = '(?:content|text|copy|images|photos|photographs|videos|materials?)';

const rx = (s) => new RegExp(s, 'i');

const FIELDS = [
  {
    key: 'deadline',
    title: 'Deadline',
    priority: 'high',
    question: 'What is the deadline?',
    unclearQuestion: 'What exact date is the deadline?',
    confirmed: [
      rx(`\\b(?:by|before|on|no later than|deadline(?: is| of|:)?|due(?: date)?(?: is| on|:)?|launch(?: date)?(?: is| on|:)?) ${DATE}`),
      rx(`\\b(?:within|in) ${NUMBER} (?:working |business )?(?:days?|weeks?|months?)\\b`),
      rx(`\\b(?:deadline|timeline)(?: is|:) ${NUMBER} (?:days?|weeks?|months?)\\b`),
    ],
    unclear: [rx('\\b(?:asap|as soon as possible|as fast as possible|soon|urgent(?:ly)?|quickly|deadline|timeline|next (?:week|month|quarter|year)|by (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday))\\b')],
  },
  {
    key: 'budget',
    title: 'Budget',
    priority: 'medium',
    question: 'What is the budget?',
    unclearQuestion: 'What is the budget figure or range?',
    confirmed: [
      rx('\\b(?:budget(?: is| of|:)?(?: around| about| up to| under| maximum| max)?|we can (?:spend|pay)(?: up to)?) ?(?:₹|\\$|€|£|rs\\.? ?|inr ?|usd ?)?\\d[\\d,.]*(?: ?(?:k|lakhs?|thousand|rupees|dollars|inr|usd))?'),
      rx('(?:₹|\\$|€|£|\\brs\\.? ?|\\binr |\\busd )\\d[\\d,.]*(?: ?(?:k|lakhs?|thousand))? budget\\b'),
    ],
    unclear: [rx('\\b(?:budget|cheap|affordable|low[- ]cost)\\b')],
  },
  {
    key: 'audience',
    title: 'Target audience',
    priority: 'medium',
    question: 'Who is the target audience?',
    unclearQuestion: 'Which specific groups make up the target audience?',
    confirmed: [
      rx('\\b(?:target audience|target users?|audience)(?: is| are|:) (?!not |unknown|tbd)[a-z]'),
      rx('\\b(?:aimed at|targeting|intended for|designed for) (?!everyone|anyone|all\\b)[a-z]'),
      rx(`\\bfor (?:our |the |local |new |young |college |school |university )*${PEOPLE}\\b`),
    ],
    unclear: [rx('\\b(?:audience|for (?:everyone|anyone|all (?:users|people|ages)))\\b')],
  },
  {
    key: 'content',
    title: 'Content responsibilities',
    priority: 'medium',
    question: 'Who provides the content (text, images, videos)?',
    unclearQuestion: 'Please confirm who provides the content, and by when.',
    confirmed: [
      rx(`\\b${PARTY} (?:will |shall |must |should |need(?:s)? to )(?:provide|supply|write|send|create|prepare|share) (?:all |the |our |every )*(?:website )?${CONTENT}\\b`),
      rx(`\\b${CONTENT} (?:will|shall|is to|are to) be (?:provided|supplied|written|sent|created|prepared) by [a-z]`),
    ],
    unclear: [rx(`\\b(?:content(?! management| writing)|copy(?=writ))\\b|\\b${CONTENT} (?:will|is|are)\\b`)],
  },
  {
    key: 'acceptance',
    title: 'Acceptance criteria',
    priority: 'medium',
    question: 'What are the acceptance criteria for calling the project complete?',
    unclearQuestion: 'Please state measurable acceptance criteria.',
    confirmed: [rx('\\b(?:acceptance criteria(?: is| are|:)|(?:considered|counts as) (?:complete|done|finished) (?:when|if)|(?:done|complete|accepted) (?:when|once)|success criteria(?: is| are|:)) [a-z0-9]')],
    unclear: [rx('\\b(?:acceptance|success criteria)\\b')],
  },
  {
    key: 'approvals',
    title: 'Responsibilities and approvals',
    priority: 'medium',
    question: 'Who is responsible for reviews and approvals?',
    unclearQuestion: 'Which named person or role gives final approval?',
    confirmed: [
      rx('\\b[a-z]+ (?:will|must|should) (?:approve|sign[- ]off|review and approve)\\b'),
      rx('\\b(?:approvals?|sign[- ]off) (?:by|from) [a-z]'),
    ],
    unclear: [rx('\\b(?:approv(?:e|al|als)|sign[- ]off)\\b')],
  },
  {
    key: 'design',
    title: 'Design preferences',
    priority: 'low',
    question: 'What design style do you prefer (colours, typography, mood)?',
    unclearQuestion: 'Please describe the preferred design style.',
    confirmed: [rx('\\b(?:colou?r (?:scheme|palette)(?: is| should be|:)|(?:use|using) (?:our )?brand colou?rs|(?:blue|green|red|black|white|purple|orange|yellow|pink) (?:and (?:white|black|gold|blue|green) )?(?:theme|colou?r scheme))')],
    unclear: [rx('\\b(?:design style|look and feel|theme)\\b')],
  },
  {
    key: 'references',
    title: 'Reference examples',
    priority: 'low',
    question: 'Are there example websites or apps you would like us to reference?',
    unclearQuestion: 'Which specific examples should we reference, and what do you like about them?',
    confirmed: [rx('\\b(?:similar to|like|reference:?|inspired by) (?:https?://|www\\.)?[a-z0-9-]+\\.(?:com|org|net|in|io|co|edu)\\b')],
    unclear: [rx('\\b(?:similar to|inspired by|something like|reference (?:site|website))\\b')],
  },
];

const OBJECTIVE =
  /\b(?:(?:main |primary )?(?:goal|objective|aim|purpose)(?: of [a-z ]{1,30}?)? (?:is|are)\b|(?:we|i) (?:want|need|would like|aim|hope) to (?:increase|improve|attract|grow|reduce|sell|promote|generate|reach|boost)\b|so that\b|in order to\b)/i;

module.exports = { FIELDS, OBJECTIVE };
