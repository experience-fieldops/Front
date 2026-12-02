const ST=["Ativo","Inativo"];
export const initialUsers=[
 {id:1,nome:"João Silva",email:"joao.silva@empresa.com.br",perfil:"Administrador",status:"Ativo",acesso:"24/08/2026 14:32"},
 {id:2,nome:"Maria Santos",email:"maria.santos@empresa.com.br",perfil:"Supervisor",status:"Ativo",acesso:"23/08/2026 11:02"},
 {id:3,nome:"Pedro Oliveira",email:"pedro.oliveira@empresa.com.br",perfil:"Supervisor",status:"Ativo",acesso:"22/08/2026 17:18"}
];

export const cfg={
 clientes:{t:"Clientes",n:"Criar cliente",nt:"Novo cliente",et:"Editar cliente",ico:"i-build",st:ST,
  cols:[["nome","Cliente"],["cnpj","CNPJ"],["email","E-mail","e"],["cidade","Cidade"]],
  f:[["nome","Razão social"],["cnpj","CNPJ"],["email","E-mail de contato","email"],["cidade","Cidade"]],
  d:[{id:1,nome:"Mineração Horizonte S.A.",cnpj:"12.345.678/0001-90",email:"contato@horizonte.com.br",cidade:"Belo Horizonte",status:"Ativo"},{id:2,nome:"Petroquímica Litoral Ltda.",cnpj:"98.765.432/0001-10",email:"operacoes@litoral.com.br",cidade:"Santos",status:"Ativo"},{id:3,nome:"Agro Vale do Sul",cnpj:"45.678.123/0001-55",email:"ti@valedosul.com.br",cidade:"Ribeirão Preto",status:"Inativo"}]},
 locais:{t:"Locais",n:"Criar local",nt:"Novo local",et:"Editar local",ico:"i-pin",st:ST,
  cols:[["nome","Local"],["cliente","Cliente"],["endereco","Endereço"],["cidade","Cidade"]],
  f:[["nome","Nome do local"],["cliente","Cliente","select","clientes"],["endereco","Endereço"],["cidade","Cidade"]],
  d:[{id:1,nome:"Planta Norte",cliente:"Mineração Horizonte S.A.",endereco:"Rod. MG-010, km 12",cidade:"Belo Horizonte",status:"Ativo"},{id:2,nome:"Terminal Santos",cliente:"Petroquímica Litoral Ltda.",endereco:"Av. Portuária, 800",cidade:"Santos",status:"Ativo"},{id:3,nome:"Armazém 3",cliente:"Agro Vale do Sul",endereco:"Estrada Rural, s/n",cidade:"Ribeirão Preto",status:"Inativo"}]},
 equipamentos:{t:"Equipamentos",n:"Criar equipamento",nt:"Novo equipamento",et:"Editar equipamento",ico:"i-mon",st:["Ativo","Manutenção","Inativo"],
  cols:[["nome","Equipamento"],["tag","Tag"],["tipo","Tipo"],["local","Local"]],
  f:[["nome","Nome do equipamento"],["tag","Tag"],["tipo","Tipo"],["local","Local","select","locais"]],
  d:[{id:1,nome:"Compressor de ar",tag:"EQ-0001",tipo:"Compressor",local:"Planta Norte",status:"Ativo"},{id:2,nome:"Bomba centrífuga",tag:"EQ-0002",tipo:"Bomba",local:"Terminal Santos",status:"Manutenção"},{id:3,nome:"Painel elétrico PE-12",tag:"EQ-0003",tipo:"Painel",local:"Armazém 3",status:"Inativo"}]},
 tarefas:{t:"Atribuições",n:"Atribuir tarefa",nt:"Nova atribuição",et:"Editar atribuição",ico:"i-check",st:["Pendente","Em andamento","Concluída","Cancelada"],
  cols:[["titulo","Tarefa"],["cliente","Cliente"],["tecnico","Técnico"],["local","Local"],["equipamentos","Equipamentos"],["prazo","Prazo"],["prio","Prioridade"]],
  f:[["titulo","Título da tarefa"],["cliente","Cliente","select","clientes"],["tipo","Tipo","select",["Inspeção","Manutenção preventiva","Calibração","Vistoria"]],["tecnico","Técnico","select","tecnicos"],["local","Local","select","locais"],["prazo","Prazo","date"],["prio","Prioridade","select",["Baixa","Média","Alta"]],["obs","Instruções ao técnico"]],
  d:[{id:1,titulo:"Inspeção trimestral do compressor",cliente:"Mineração Horizonte S.A.",tipo:"Inspeção",tecnico:"Carlos Mendes",local:"Planta Norte",equipamentos:["Compressor de ar"],prazo:"2026-11-27",prio:"Alta",obs:"Registrar pressão e temperatura com fotos.",status:"Em andamento"},{id:2,titulo:"Calibração da bomba centrífuga",cliente:"Petroquímica Litoral Ltda.",tipo:"Calibração",tecnico:"Ana Souza",local:"Terminal Santos",equipamentos:["Bomba centrífuga"],prazo:"2026-11-30",prio:"Média",obs:"",status:"Pendente"},{id:3,titulo:"Vistoria do painel PE-12",cliente:"Agro Vale do Sul",tipo:"Vistoria",tecnico:"Carlos Mendes",local:"Armazém 3",equipamentos:["Painel elétrico PE-12"],prazo:"2026-11-20",prio:"Baixa",obs:"",status:"Concluída"}]},
 tecnicos:{t:"Técnicos",n:"",ico:"i-user",st:["Disponível","Em campo","Offline"],act:"Atribuir tarefa",go:"tarefas",
  cols:[["nome","Técnico"],["email","E-mail","e"],["abertas","Tarefas abertas"],["sync","Última sincronização"]],
  f:[],
  d:[{id:1,nome:"Carlos Mendes",email:"carlos.mendes@empresa.com.br",abertas:"0",sync:"24/11/2026 09:12",status:"Em campo"},{id:2,nome:"Ana Souza",email:"ana.souza@empresa.com.br",abertas:"0",sync:"24/11/2026 08:40",status:"Disponível"},{id:3,nome:"Rafael Lima",email:"rafael.lima@empresa.com.br",abertas:"0",sync:"23/11/2026 17:55",status:"Offline"}]}
};
