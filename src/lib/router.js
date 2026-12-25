/* The page is chosen by the part of the address after #, for example #/student/mentors. */
export const read = () => location.hash.replace(/^#\/?/, '');
export const go = to => { location.hash = '#/' + to; };
