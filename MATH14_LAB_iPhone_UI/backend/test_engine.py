import unittest
from calculations import calculate

class EngineTest(unittest.TestCase):
    def test_one(self):
        r=calculate(1,{'table':',CpE,IT\nLaptop,54,66\nDesktop,30,22\nTablet,10,18','row':'Laptop','col':'CpE'})
        self.assertEqual(r['N'],200)
        self.assertAlmostEqual(r['selected']['joint'],.27)
    def test_two(self):
        r=calculate(2,{'table':',0,1,2\n0,0.06,0.08,0.02\n1,0.10,0.18,0.06\n2,0.12,0.26,0.12','queryX':'2','queryY':'1','maxX':'1','minSum':'2','firstPass':'.92','secondPass':'.88'})
        self.assertAlmostEqual(r['EX'],1.34)
        self.assertAlmostEqual(r['psum'],.56)
    def test_three(self):
        r=calculate(3,{'population':'2,4,6,8,10','nA':'2','nB':'3'})
        self.assertEqual(r['N'],5)
        self.assertAlmostEqual(r['estB']['variance'],4/3)
    def test_four(self):
        r=calculate(4,{'mu':'48','sigma':'9','n':'36','a':'45','b':'50','lower':'46.5','upper':'49.5','delta':'1.5','percentile':'.95'})
        self.assertAlmostEqual(r['se'],1.5)
        self.assertAlmostEqual(r['less'],.02275013,places=5)
    def test_five(self):
        r=calculate(5,{'mean':'40.2','s':'1.6','n':'64','successes':'165','np':'250','z':'1.96','desired':'.2','varMean':'1.333333','varMedian':'2.4'})
        self.assertEqual(r['required'],246)
    def test_six(self):
        r=calculate(6,{'xbar':'28.6','s':'3.2','n':'45','levels':'90,95,99','successes':'148','np':'400','propLevel':'95','threshold':'.4'})
        self.assertAlmostEqual(r['p'],.37)
        self.assertEqual(len(r['intervals']),3)
    def test_rejects_bad_prob(self):
        with self.assertRaises(ValueError):calculate(2,{'table':',0,1\n0,.5,.5\n1,.5,.5','queryX':'0','queryY':'1'})
if __name__=='__main__':unittest.main()
