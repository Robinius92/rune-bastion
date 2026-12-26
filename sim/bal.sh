# usage: bal.sh tag n govs mode
for p in 0 1; do node sim/bot12.js ${4:-aim} $2 ${5:-n} $p out/$1$p.json $3 8 & done; wait; node sim/rep2.js out/$1[01].json
