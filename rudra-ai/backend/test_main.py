import json
import unittest
from types import SimpleNamespace as Obj
from unittest.mock import patch

from fastapi.testclient import TestClient

import main


class Tests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(main.app)
        main.visits.clear()
        main.budget.clear()
        key = patch.object(main, 'KEY', '')
        key.start()
        self.addCleanup(key.stop)

    def post(self, **kwargs):
        return self.client.post('/api/chat', json=kwargs)

    def test_public(self):
        self.assertEqual(self.client.get('/api/health').json(), {'ok': True, 'ai_configured': False})
        profile = self.client.get('/api/profile').json()
        self.assertEqual(len(profile['projects']), 3)
        self.assertNotIn('phone', profile)
        self.assertEqual(self.post(message='skills').status_code, 503)

    def test_roles_are_public_but_example_requirements_are_not_candidate_facts(self):
        profile = self.client.get('/api/profile').json()
        self.assertEqual(len(profile['roles']), 6)
        self.assertEqual(len(set(sum(profile['skills'].values(), []))), 59)
        self.assertNotIn('PyTorch', main.SYSTEM)
        for role in profile['roles']:
            self.assertIn(role['title'], main.SYSTEM)
            self.assertIn(role['project'], [p['id'] for p in profile['projects']])

    def test_invalid(self):
        for message in ('', ' ', 'x'*1501, 42):
            self.assertEqual(self.post(message=message).status_code, 422)
        self.assertEqual(self.post(message='hello', history=[{'role': 'system', 'content': 'foo'}]).status_code, 422)
        self.assertEqual(self.post(message='a'*70000).status_code, 413)
        self.assertEqual(self.client.post('/api/chat', json={}, headers={'Origin': 'https://example.org'}).status_code, 403)

    def test_recruiter_reply_guidance(self):
        self.assertEqual(main.PROFILE.education[0]['title'], 'B.Tech in Computer Science')
        self.assertNotIn('Computer Science and Technology', main.SYSTEM)
        self.assertIn('Use a table only when explicitly requested', main.SYSTEM)
        self.assertIn('or add a generic Gaps section', main.SYSTEM)

    @patch.object(main, 'KEY', 'fake')
    def test_sse_provider(self):
        captured = {}

        async def stream():
            for word in ('Rudra', ' 📚'):
                yield Obj(choices=[Obj(delta=Obj(content=word), finish_reason=None)])

        async def create(**kwargs):
            captured.update(kwargs)
            return stream()

        with patch.object(main, 'AsyncGroq') as groq:
            groq.return_value.__aenter__.return_value.chat.completions.create = create
            r = self.post(message='who?', history=[{'role': 'user', 'content': 'what?'}])
            self.assertEqual([json.loads(x) for x in r.iter_lines()],
                             [{'text': 'Rudra'}, {'text': ' 📚'}, {'done': True}])
            self.assertTrue(captured['stream'])
            self.assertEqual(captured['messages'][0]['role'], 'system')
            self.assertIn('CareerPilot AI', captured['messages'][0]['content'])
            self.assertEqual(captured['messages'][1]['content'], 'what?')
            self.assertNotIn('fake', json.dumps(captured['messages']))

    @patch.object(main, 'KEY', 'fake')
    def test_errors_and_limits(self):
        with patch.object(main, 'AsyncGroq', side_effect=RuntimeError('private')):
            for _ in range(6):
                r = self.post(message='q')
                self.assertNotIn('private', r.text)
                self.assertIn('unavailable', r.text)
            self.assertEqual(self.post(message='q').status_code, 429)
