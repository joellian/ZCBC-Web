import { CHAIRMAN, PASTOR, leadershipDepartments } from './aboutUsDefaults';

const isPastor = (leader) => PASTOR.test(leader.title);

/** "Women's Department", "Womens department" and "Women" are all the same one. */
const departmentKey = (name) =>
  name
    .toLowerCase()
    .replace(/[\u2019']/g, '')
    .replace(/\s*department\s*$/, '')
    .trim()
    .replace(/^(wo)?mens$/, (word) => word.slice(0, -1));

/**
 * Sorts leaders into departments and fills the open places with
 * "Name coming soon" cards. The pastor always comes first and is `featured`, then the
 * chairman.
 *
 * @returns {{ name: string, cards: object[] }[]}
 */
export function groupLeaders(leaders) {
  const departments = leadershipDepartments.map((department) => ({
    ...department,
    key: departmentKey(department.name),
    people: [],
  }));

  leaders.forEach((leader) => {
    // The pastor is counted with the deacons, whatever the Department field says.
    const key = isPastor(leader) ? 'deacons' : departmentKey(leader.department);
    let department = departments.find((item) => item.key === key);
    if (!department) {
      department = { key, name: leader.department, openings: [], people: [] };
      departments.push(department);
    }
    department.people.push(leader);
  });

  return departments.map(({ name, openings, people }) => {
    const open = [...openings];
    people.forEach((person) => {
      const filled = open.findIndex(({ match }) => match.test(person.title));
      if (filled >= 0) open.splice(filled, 1);
    });
    const isChairman = (person) => CHAIRMAN.test(person.title);
    const cards = [
      ...people.filter(isChairman),
      ...people.filter((person) => !isChairman(person)),
      ...open.map(({ title }, index) => ({
        documentId: `open-${index}`,
        name: 'Name coming soon',
        title,
        isOpen: true,
      })),
    ];
    const pastor = cards.find(isPastor);
    if (!pastor) return { name, cards };
    return {
      name,
      cards: [{ ...pastor, featured: true }, ...cards.filter((card) => card !== pastor)],
    };
  });
}
