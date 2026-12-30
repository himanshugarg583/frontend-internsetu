/** Shared between the contact form and the 3D letter beside it: how far each line is filled (0 to 1), and how often a message was sent. */
export const letter = { lines: [0, 0, 0, 0, 0, 0, 0], sent: 0 };

export const letterSent = () => { letter.sent++; };
