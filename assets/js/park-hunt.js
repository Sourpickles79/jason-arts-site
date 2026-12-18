(() => {
  const sets = [
    ['A purple backpack','A dog in a tunnel','A hat up high'],
    ['A hoop to jump through','A birdhouse on a tree','A bottle on a bench'],
    ['A red flying disc','A snail near a dog','A striped ramp'],
    ['A dog above the grass','A bin with a recycling sign','A bench behind the ramp']
  ];
  const box = document.querySelector('#clues');
  const next = document.querySelector('#nextHunt');
  const status = document.querySelector('#success');
  let index = Math.floor(Date.now()/604800000) % sets.length;
  function show(){
    box.replaceChildren(...sets[index].map(text=>{
      const label=document.createElement('label'),check=document.createElement('input');
      check.type='checkbox';
      label.append(check,' '+text);
      return label;
    }));
    status.textContent='';
  }
  box.onchange=()=>{
    status.textContent=box.querySelector('input:not(:checked)')?'':'All three found! Can you invent a clue for someone else?';
  };
  next.hidden=false;
  next.onclick=()=>{index=(index+1)%sets.length;show();box.querySelector('input').focus()};
  show();
})();
