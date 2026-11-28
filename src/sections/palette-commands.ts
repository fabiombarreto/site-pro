import { strings } from '../strings';

export type PaletteAction =
  'goto' | 'project' | 'run-all' | 'replay' | 'speed' | 'theme' | 'link';

export interface PaletteCommand {
  id: string;
  label: string;
  action: PaletteAction;
  value: string;
  href?: string;
}

export function buildCommands(input: {
  home: boolean;
  projects: readonly { slug: string; title: string }[];
  links: { github: string; linkedin: string };
}): PaletteCommand[] {
  const c = strings.palette.commands;
  const commands: PaletteCommand[] = [];
  for (const link of strings.nav.links) {
    commands.push({
      id: `goto-${link.id}`,
      label: c.goTo(link.label),
      action: 'goto',
      value: link.id,
    });
  }
  for (const project of input.projects) {
    commands.push({
      id: `project-${project.slug}`,
      label: c.openProject(project.title),
      action: 'project',
      value: project.slug,
      href: `/projects/${project.slug}`,
    });
  }
  if (input.home) {
    commands.push(
      { id: 'run-all', label: c.runAll, action: 'run-all', value: '' },
      { id: 'replay', label: c.replay, action: 'replay', value: '' },
      { id: 'speed-1', label: c.speed1, action: 'speed', value: '1' },
      { id: 'speed-2', label: c.speed2, action: 'speed', value: '2' },
      { id: 'speed-inf', label: c.speedInf, action: 'speed', value: 'inf' },
    );
  }
  commands.push(
    {
      id: 'theme-midnight',
      label: c.themeMidnight,
      action: 'theme',
      value: 'midnight',
    },
    {
      id: 'theme-daylight',
      label: c.themeDaylight,
      action: 'theme',
      value: 'daylight',
    },
    {
      id: 'link-github',
      label: c.openGitHub,
      action: 'link',
      value: 'github',
      href: input.links.github,
    },
    {
      id: 'link-linkedin',
      label: c.openLinkedIn,
      action: 'link',
      value: 'linkedin',
      href: input.links.linkedin,
    },
  );
  return commands;
}
