var sum_to_n_a = function (n: number) {
  // Original loop 1 to 5
  var sum = 0;

  for (var i = 1; i < n + 1; i++) {
    sum += i;
  }

  return sum;
};

var sum_to_n_b = function (n: number) {
  return Array.from({ length: n }, (_, i) => i + 1).reduce((a, b) => a + b, 0);
};

var sum_to_n_c = function (n: number) {
  // your code here
  //   Formula n(n + 1) / 2
  return (n * (n + 1)) / 2;
};

console.log("Loop 1 -> 5:", sum_to_n_a(20)); // Time complexity O(n)
console.log("Functional approach:", sum_to_n_b(20)); // Time complexity O(n)
console.log("Formula:", sum_to_n_c(20)); // Time complexity O(1)
