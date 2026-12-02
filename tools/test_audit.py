import unittest
from audit import audit

def sample():
    return {"plan":{"unit":"m","boundary":{"x":0,"y":0,"w":4,"h":5},"rooms":[{"name":"A","x":0,"y":0,"w":2,"h":5},{"name":"B","x":2,"y":0,"w":2,"h":5}]}}

class AuditTests(unittest.TestCase):
    def test_valid(self):
        self.assertTrue(audit(sample())["passed"])
    def test_overlap_and_gap(self):
        data=sample()
        data["plan"]["rooms"][1]["x"]=1
        self.assertFalse(audit(data)["passed"])
        self.assertEqual(audit(data)["overlaps"], [["A","B"]])
    def test_outside(self):
        data=sample()
        data["plan"]["rooms"][1]["x"]=3
        self.assertEqual(audit(data)["outside"], ["B"])
    def test_invalid(self):
        data=sample()
        data["plan"]["rooms"][0]["w"]=-1
        with self.assertRaises(ValueError):
            audit(data)
