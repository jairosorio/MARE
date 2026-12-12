/* Saber técnico de Peter, sacado del libro «Ordeño eficiente» (guía técnica de ordeño).
   mareSaber.buscar(texto) devuelve una respuesta corta, o null si la pregunta no es de datos.
   El texto ya llega en minúscula y sin tildes. */
(function(){
var T=[
{k:["cada cuanto","cuando","vida util","cambi","reemplaz","durac","cuantos ordenos","dura"],t:["pezonera","mamila","liner"],
 r:"Según los manuales multimarcas, Don, las pezoneras se cambian por lo que llegue primero: las de 2500 ordeños, a los 6 meses, 2500 ordeños o 450 horas de trabajo. Las de 1200 ordeños, a los 3 meses, 1200 ordeños o 250 horas. Y si cambia una, cambie las cuatro de la unidad."},
{k:["calcul","formula","cuantos dias","dias"],t:["pezonera","mamila"],
 r:"Para saber cada cuántos días cambiar las pezoneras: multiplique el número de unidades de ordeño por la vida útil de la pezonera, y divídalo por el número de vacas por los ordeños al día. Ejemplo: 8 unidades por 2500, dividido por 100 vacas por 2 ordeños, da 100 días."},
{k:["tamano","escoger","elegir","seleccion","diametro","tubo corto"],t:["pezonera","mamila","tubo corto"],
 r:"La pezonera se escoge según el tamaño promedio de los pezones del hato: boca, cuerpo y tubo corto. El tubo corto de leche debe tener mínimo 10 milímetros, para evitar tapones de leche que suben las mastitis."},
{k:["retencion","retiene","queda leche","residual","cuanta leche"],t:["leche","retencion","retiene","residual"],
 r:"En equipos multimarcas, ordeñe a mano después de la máquina unas vacas de menos de 120 días de paridas. Es normal que quede de 500 a 600 centímetros cúbicos. Si queda más, revise la posición de la unidad, pezoneras gastadas, el pulsado y los diámetros de las mangueras. Ojo: un litro que no se saca en los primeros 90 a 120 días son de 200 a 350 litros menos en la lactancia."},
{k:["nivel","cuanto","cual","recomend","ideal","normal","debe","kpa","pulgada"],t:["vacio"],
 r:"El vacío de trabajo según la línea, Don: línea baja de 42 a 46 kPa, línea media de 46 a 49 kPa y línea alta de 47 a 51 kPa. En el colector, durante el pico de leche, debe quedar entre 39 y 42 kPa. Y una caída de más de 2 kPa ya afecta el ordeño."},
{k:["reserva","bomba","capacidad","litros por minuto","tamano","que bomba","calcul","altitud","altura"],t:["vacio","bomba de vacio","reserva"],
 r:"Para la reserva de vacío, la guía multimarcas es esta: mil litros por minuto de base, más 60 a 70 litros por minuto por cada unidad de ordeño. La norma ASAE pide 85 litros por unidad más mil. Y en tierra alta, como aquí en Colombia, la bomba rinde menos: hay que corregir por la altitud."},
{k:["regulador","eficiencia"],t:["regulador"],
 r:"El regulador debe mantener el vacío estable, con variación de máximo 1 kPa. Su eficiencia es la reserva efectiva dividida por la reserva manual, por cien, y debe pasar del 90 %. Si no, revise el sensor y que no haya estorbos al paso del aire."},
{k:["seguridad","valvula","limite"],t:["valvula de seguridad","valvula limite"],
 r:"La válvula de seguridad actúa entre 55 y 60 kPa. Se pone una por cada 1500 litros de capacidad de la bomba de vacío."},
{k:["vacuometro","manometro","error","calibr"],t:["vacuometro","manometro"],
 r:"El vacuómetro no debe equivocarse en más de 1 kPa frente al vacío de trabajo. Si duda, compárelo con un medidor calibrado del técnico."},
{k:["cuantas","pulsaciones","relacion","ritmo","por minuto","especific","normal","como debe","60","masaje"],t:["puls"],
 r:"El pulsado en equipos multimarcas: 60 pulsaciones por minuto, con margen de 3 arriba o abajo. La relación puede ser 60 a 40, 65 a 35 o 70 a 30, sin desviarse más de 5 puntos. La fase de masaje no menos del 15 % del ciclo, y entre dos pezoneras de la misma unidad no más de 5 puntos de diferencia."},
{k:["consumo","cuanto aire","litros","filtro"],t:["pulsador","retirador","acr","linea de pulsado","linea de pulsacion"],
 r:"Cada pulsador gasta unos 30 litros de aire por minuto y cada retirador ACR unos 20. Con MilkMaster sume 100 litros por minuto más. La entrada de vacío del pulsador debe ser de 16 milímetros, y no ponga más de 8 pulsadores por filtro."},
{k:["hiperqueratosis","pezon","punta","congest","heridas","callo","anillo","everti"],t:["pezon","hiperqueratosis","punta","congest","anillo","callo"],
 r:"Si los pezones salen con callo en la punta, anillos, congestión o puntos rojos, casi siempre es el pulsado o el vacío fuera de medida. Eso es hiperqueratosis y sube la mastitis. Pida un control estático y dinámico del equipo, que miden el pulsado con gráfica."},
{k:["pendiente","inclinacion","caida"],t:["linea de leche","tuberia","caneria"],
 r:"La línea de leche debe bajar hacia la unidad final con una pendiente entre 0,5 y 2 %. Así la leche corre sin hacer tapones. Y son mejores las líneas dobles."},
{k:["diametro","tamano","calcul","flujo","disen","caida"],t:["linea de leche","tuberia","caneria"],
 r:"La línea de leche se diseña para 4 litros por minuto por vaca, o 5 en hatos de alta producción. La caída de vacío no debe pasar de 2 kPa con todas las unidades trabajando. Y gasta 10 litros de aire por minuto más 2 por cada unidad."},
{k:["largo","largos","longitud","metros","diametro","manguera"],t:["tubo largo","manguera larga","manguera de leche","mangueras de leche"],
 r:"El tubo largo de leche no debe pasar de 3 metros en línea media, ni de 1,5 metros en línea baja. El diámetro va de 12,5 a 16 milímetros."},
{k:["altura","alto","donde"],t:["unidad final","recibidor"],
 r:"En línea media, la línea de leche no debe quedar a más de 1,6 a 1,8 metros sobre el piso de la vaca. La unidad final va en la fosa, fácil de revisar y limpiar."},
{k:["temperatura","grados","caliente","fria","agua"],t:["lavado","lavar","limpieza","enjuague","agua"],
 r:"Las temperaturas del lavado en equipos multimarcas: primer enjuague con agua tibia de 35 a 40 grados. Lavado alcalino con agua a 75 grados, y se termina cuando el retorno baja a 49 grados, unos 7 a 10 minutos. Enjuague ácido a 35 o 40 grados por 5 minutos."},
{k:["secuencia","pasos","como","orden","proceso","ciclo","rutina"],t:["lavado","lavar","limpieza","cip"],
 r:"El lavado del equipo va así, Don. Uno: enjuague con agua tibia, 10 litros por unidad. Dos: detergente alcalino clorado a 75 grados, por unos 10 minutos. Tres: enjuague ácido a 35 o 40 grados, 5 minutos, que deje pH de 2 a 3. Y de 20 a 30 minutos antes de ordeñar, sanitice con cloro de 100 a 200 partes por millón, agua al tiempo, 5 minutos."},
{k:["cuanta agua","litros","cantidad","volumen"],t:["lavado","lavar","limpieza","enjuague","agua"],
 r:"El agua del lavado: 10 litros por unidad en el enjuague, de 5 a 10 litros por unidad en el alcalino y 5 litros por unidad en el ácido. Al final deben quedar 3 a 4 litros en la trampa sanitaria, señal de que se lavó también la trampa."},
{k:["acido","ph"],t:["acido","ph"],
 r:"El enjuague ácido va justo después del alcalino, a 35 o 40 grados por 5 minutos, y debe dejar pH de 2 a 3. Así baja el pH de 12 a 2 de golpe, quita la piedra de leche y frena las bacterias."},
{k:["cloro","sanitiz","desinfect","antes de ordenar"],t:["cloro","sanitiz","desinfect"],
 r:"De 20 a 30 minutos antes de ordeñar, se sanitiza el equipo con cloro de 100 a 200 partes por millón, con agua al tiempo, por 5 minutos. No use agua de más de 50 grados porque daña el desinfectante."},
{k:["velocidad","bache","slug","agua no sube"],t:["lavado","linea"],
 r:"Para un buen lavado, el agua debe correr por la línea a 7 a 10 metros por segundo, en baches. Si la línea es de más de 50 milímetros o muy larga, use un pulsador de lavado electrónico."},
{k:["enfri","frio","placa","tanque","termo"],t:["tanque","enfri","placa","leche fria"],
 r:"Para el tanque de frío, calcule los litros por ordeño: vacas en ordeño por litros por vaca. Multiplique por 22,9 si tiene preenfriador de placas, o por 34,4 si no tiene. Eso da las kilocalorías que debe sacar el equipo de frío."},
{k:["control","revision","mantenimiento","estatico","dinamico","cada cuanto","prueba","chequeo"],t:["equipo","maquina","control","revision","mantenimiento","estatico","dinamico"],
 r:"Se recomiendan dos controles del equipo: el estático, sin vacas, que mide bomba, regulador y pulsado; y el dinámico, ordeñando, que mira el vacío en el colector durante el pico de leche. Hágalos de forma periódica para prevenir, no solo cuando ya hay daño. Si quiere, le paso con un técnico de MARE para agendarlo."},
{k:["retirador","acr","sobreordeno","sobre ordeno","milkmaster"],t:["retirador","acr","sobreordeno","sobre ordeno","milkmaster"],
 r:"Los retiradores automáticos ACR quitan la unidad cuando baja el flujo, así se evita el sobreordeño que lastima el pezón. Además, al retirar, el pulsador para y se cuida la reserva de vacío."},
{k:["fuga","perdida","valvula de cierre","corte"],t:["valvula de cierre","valvula de corte","colector"],
 r:"Las válvulas de cierre de las unidades no deben perder más de 2 litros de aire por minuto. Si pierden más, le roban vacío a todo el equipo."}
];
var PREG=/\?|cada cuanto|cuanto|cuanta|cual|como |que (temperatura|presion|nivel|es|tan)|por que|recomiend|ideal|normal|debe|deberia|sirve|calcul|dime|digame|cuenteme|explic|manual|delaval|especific/;
function buscar(s){if(!s||!PREG.test(s))return null;var b=null,sc=0;
 T.forEach(function(x){var t=0,k=0;x.t.forEach(function(w){if(s.indexOf(w)>-1)t++});if(!t)return;
  x.k.forEach(function(w){if(s.indexOf(w)>-1)k++});var p=t+k*2;if(k&&p>sc){sc=p;b=x}});
 return b?b.r:null}
window.mareSaber={buscar:buscar,temas:T.length};
})();
