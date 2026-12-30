import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import agent
from memory import select, state


class AgentTests(unittest.TestCase):
    def test_budget(self):
        self.assertEqual(select(['abc', 'abc', 'def', 'g'], list, 4),
                         (list('abcg'), ['def']))
        for n in (0, 6001):
            with self.assertRaises(ValueError):
                select([], list, n)

    def test_state(self):
        self.assertEqual(state()['version'], json.loads(Path('package.json').read_text())['version'])

    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        old = os.getcwd()
        self.addCleanup(os.chdir, old)
        self.folder = folder.name

    def test_profiles(self):
        os.chdir(self.folder)
        for profile, expected in [('local', ['lingo']), ('jira', ['lingo', 'atlassian'])]:
            agent.mcp('claude', profile)
            config = json.loads((agent.local/'claude.json').read_text())
            self.assertEqual(list(config['mcpServers']), expected)

    def test_graph(self):
        os.chdir(self.folder)
        path = Path('apps/a.ts')
        path.parent.mkdir()
        path.write_text('a')
        result = agent.local/'index/graphify-out/graph.json'
        result.parent.mkdir(parents=True)
        result.write_text('{}')
        with patch.object(agent, 'sources', side_effect=[[path], [path], [path], []]), patch.object(agent.sp, 'run') as run:
            agent.graph()
            agent.graph()
            self.assertEqual(run.call_count, 1)
            path.write_text('b')
            agent.graph()
            agent.graph()
            self.assertEqual(run.call_count, 3)
            self.assertFalse((agent.local/'index'/path).exists())


if __name__ == '__main__':
    unittest.main()
