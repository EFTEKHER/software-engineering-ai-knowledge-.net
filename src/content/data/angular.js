// Write \{ after $ and \` for a backtick: r turns them into plain characters.
const r = (s, ...v) => String.raw(s, ...v).replace(/\\([`{])/g, "$1");
const ng = (h, more) => ({ lang: "angular", live: "angular", h, ...more });
export default {
  basic: [
["What is Angular? · Angular কী?","Angular is a full kit from Google for building web apps: pages, forms, data, tests. You write TypeScript classes with a template. Banks and big offices use it a lot.","Angular হলো Google-এর পুরো kit, web app বানানোর জন্য: page, form, data, test। Template-সহ TypeScript class লেখেন। Bank ও বড় অফিসে বেশি চলে।","React is an engine, and you choose the other car parts. Angular is a complete car.","React হলো engine, বাকি অংশ নিজে বাছেন। Angular হলো পুরো গাড়ি।",r`npm install -g @angular/cli
ng new tea-shop            # answer the questions, the defaults are fine
cd tea-shop
ng serve                   # opens on http://localhost:4200

ng generate component menu # makes a new component
ng build                   # the files to publish are in dist/

# where things are
#   src/main.ts            starts the app
#   src/app/app.ts         the first component
#   src/app/app.routes.ts  which address shows which page
#   src/app/app.config.ts  settings for the whole app`,"Mixing up Angular and AngularJS. AngularJS (version 1) is old and closed. Look for tutorials on version 20 or newer.","Angular ও AngularJS গুলিয়ে ফেলা। AngularJS (version 1) পুরোনো ও বন্ধ। Version 20 বা নতুনের tutorial দেখুন।","What should you know before Angular?","Angular-এর আগে কী জানা উচিত?","HTML, CSS, JavaScript and a little TypeScript. See the Frontend section.","HTML, CSS, JavaScript ও একটু TypeScript। Frontend section দেখুন।",{lang:"bash",steps:["Install Node.js (the LTS version).","Run the commands below.","Open the folder in VS Code and add the 'Angular Language Service' extension.","Change a word in src/app/app.html and watch the page change."],stepsBn:["Node.js (LTS version) install করুন।","নিচের command চালান।","Folder VS Code-এ খুলে 'Angular Language Service' extension দিন।","src/app/app.html-এ একটি শব্দ বদলে page-এর বদল দেখুন।"],note:["These lessons use Angular 22 (December 2026).","এই পাঠগুলো Angular 22 দিয়ে লেখা (ডিসেম্বর ২০২৬)।"]}],
["Your first component · প্রথম component","A component is a class with a template. The selector is its own HTML tag. {{ }} shows a value from the class.","Component হলো template-সহ class। selector হলো তার নিজের HTML tag। {{ }} class-এর মান দেখায়।","A shop sign with a frame (template) and words you can change (class).","দোকানের signboard: frame হলো template, বদলানো যায় এমন লেখা হলো class।",r`import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  template: \`
    <h2>{{ name }}</h2>
    <p>Open {{ open }} to {{ close }}. That is <b>{{ close - open }} hours</b>.</p>
  \`,
})
export class App {
  name = "Asha Tea Shop";
  open = 8;
  close = 22;
}`,"Writing real work inside {{ }}. Keep it to simple values and do the work in the class.","{{ }}-এর ভেতরে বড় কাজ লেখা। সেখানে সহজ মান রাখুন, কাজ class-এ করুন।","Where does a long template go?","লম্বা template কোথায় রাখবেন?","In its own file: templateUrl: './app.html'.","আলাদা file-এ: templateUrl: './app.html'।",ng(130)],
["Binding: [ ] and ( ) · Binding: [ ] ও ( )","[property] sends a value into the page. (event) calls your method when something happens.","[property] page-এ মান পাঠায়। (event) কিছু ঘটলে আপনার method ডাকে।","[ ] is a pipe that brings water in. ( ) is a bell that calls you.","[ ] হলো পানি আসার pipe। ( ) হলো ঘণ্টা, যা আপনাকে ডাকে।",r`import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  template: \`
    <input aria-label="Name" [value]="name()" (input)="change($event)" />
    <button [disabled]="name() === ''" (click)="clear()">Clear</button>
    <p>Hello {{ name() || "friend" }}!</p>
  \`,
})
export class App {
  name = signal("Asha");

  change(event: Event) {
    this.name.set((event.target as HTMLInputElement).value);
  }
  clear() {
    this.name.set("");
  }
}`,"Writing disabled=\"{{ x }}\". The button is then always disabled. Use [disabled]=\"x\".","disabled=\"{{ x }}\" লেখা। তখন button সব সময় বন্ধ থাকে। [disabled]=\"x\" দিন।","What is $event?","$event কী?","The event itself, such as the click or the typing.","ঘটনাটি নিজেই, যেমন click বা লেখা।",ng(110)],
["Signals: values that tell the page · Signal: যে মান page-কে জানায়","A signal holds a value. Read it with (). Change it with set or update, and Angular redraws only what uses it.","Signal একটি মান রাখে। () দিয়ে পড়ুন। set বা update দিয়ে বদলান, Angular শুধু দরকারি অংশ আবার আঁকে।","A radio station: change the song once, and every radio plays it.","Radio station: একবার গান বদলালে সব radio-তে বাজে।",r`import { Component, computed, signal } from "@angular/core";

@Component({
  selector: "app-root",
  template: \`
    <p>{{ cups() }} cups = <b>{{ total() }} taka</b></p>
    <button [disabled]="cups() === 1" (click)="less()">Less</button>
    <button (click)="more()">More</button>
  \`,
})
export class App {
  cups = signal(1);
  total = computed(() => this.cups() * 20); // counts again when cups changes

  more() {
    this.cups.update((c) => c + 1);
  }
  less() {
    this.cups.update((c) => c - 1);
  }
}`,"Forgetting the (). cups is the box, cups() is the value inside.","() ভুলে যাওয়া। cups হলো বাক্স, cups() হলো ভেতরের মান।","Can you call total.set(100)?","total.set(100) দেওয়া যায়?","No. A computed value follows its formula.","না। computed মান তার সূত্র মেনে চলে।",ng(120)],
["Show and repeat: @if and @for · দেখানো ও বারবার: @if ও @for","@if shows a part only when it is true. @for repeats a part for each item. track tells Angular which item is which.","@if সত্যি হলে তবেই অংশ দেখায়। @for প্রতি item-এ অংশ আবার দেখায়। track বলে কোনটি কোন item।","A class list: call each name, and if the room is empty say so.","ক্লাসের তালিকা: প্রত্যেকের নাম ডাকুন, ঘর ফাঁকা হলে তা বলুন।",r`import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  template: \`
    <ul>
      @for (item of items(); track item.id) {
        <li>
          {{ $index + 1 }}. {{ item.name }}
          @if (item.price > 40) {
            <small>(special)</small>
          }
          <button (click)="remove(item.id)">Remove</button>
        </li>
      } @empty {
        <li>The menu is empty.</li>
      }
    </ul>
  \`,
})
export class App {
  items = signal([
    { id: 1, name: "Tea", price: 20 },
    { id: 2, name: "Cake", price: 50 },
    { id: 3, name: "Coffee", price: 80 },
  ]);

  remove(id: number) {
    this.items.update((list) => list.filter((x) => x.id !== id));
  }
}`,"Changing the list with push. The signal keeps the same array and the page does not change. Make a new array.","push দিয়ে তালিকা বদলানো। Array একই থাকে, page বদলায় না। নতুন array বানান।","Old code has *ngIf and *ngFor. What are they?","পুরোনো code-এ *ngIf ও *ngFor থাকে। এগুলো কী?","The older way to write @if and @for. They do the same job.","@if ও @for লেখার পুরোনো উপায়। কাজ একই।",ng(180)],
["Colours and classes · রং ও class","[class.name] turns a CSS class on or off. [style.x] sets one style. Styles in a component stay inside that component.","[class.name] CSS class চালু বা বন্ধ করে। [style.x] একটি style দেয়। Component-এর style শুধু তার ভেতরেই থাকে।","Paint in your own room does not change the neighbour's wall.","নিজের ঘরের রং প্রতিবেশীর দেয়াল বদলায় না।",r`import { Component, computed, signal } from "@angular/core";

@Component({
  selector: "app-root",
  styles: \`
    p { padding: 12px; border-radius: 8px; background: #e2f4ec; }
    p.low { background: #fde8e6; color: #8f1d14; }
    .bar { height: 10px; background: #17694f; border-radius: 5px; }
  \`,
  template: \`
    <p [class.low]="low()">Balance: {{ balance() }} taka {{ low() ? "(low)" : "" }}</p>
    <div class="bar" [style.width.%]="balance() / 50"></div>
    <br />
    <button (click)="spend()" [disabled]="balance() < 1500">Spend 1500</button>
  \`,
})
export class App {
  balance = signal(5000);
  low = computed(() => this.balance() < 1000);

  spend() {
    this.balance.update((b) => b - 1500);
  }
}`,"Showing trouble only with colour. Write the word too, as '(low)' does here.","সমস্যা শুধু রং দিয়ে দেখানো। শব্দও লিখুন, যেমন এখানে '(low)'।","Where do styles for the whole site go?","পুরো site-এর style কোথায় যায়?","In src/styles.css.","src/styles.css-এ।",ng(160)],
  ],
  mid: [
["Parent and child: input and output · Parent ও child: input ও output","input() brings data into a child. output() tells the parent that something happened.","input() child-এ data আনে। output() parent-কে জানায় যে কিছু ঘটেছে।","A waiter gets the order paper (input) and calls 'ready!' (output).","Waiter order-এর কাগজ পান (input), তারপর ডাকেন 'তৈরি!' (output)।",r`import { Component, computed, input, output, signal } from "@angular/core";

@Component({
  selector: "tea-card",
  template: \`
    <div class="card">
      <b>{{ name() }}</b>: {{ price() }} taka
      <button (click)="add.emit(price())">Add</button>
    </div>
  \`,
})
export class TeaCard {
  name = input.required<string>();
  price = input(20); // 20 when the parent gives nothing
  add = output<number>();
}

@Component({
  selector: "app-root",
  imports: [TeaCard],
  template: \`
    <tea-card name="Milk tea" (add)="put($event)" />
    <tea-card name="Coffee" [price]="80" (add)="put($event)" />
    <p>Total: <b>{{ total() }} taka</b></p>
  \`,
})
export class App {
  prices = signal<number[]>([]);
  total = computed(() => this.prices().reduce((a, b) => a + b, 0));

  put(price: number) {
    this.prices.update((p) => [...p, price]);
  }
}`,"Forgetting the child in imports. Angular then says it does not know the tag.","imports-এ child না দেওয়া। Angular তখন বলে tag চেনে না।","Why [price]=\"80\" but name=\"Coffee\"?","[price]=\"80\" কিন্তু name=\"Coffee\" কেন?","With [ ] it is the number 80. Without it, it is text.","[ ] দিলে সংখ্যা ৮০। না দিলে লেখা।",ng(210)],
["Services: shared work · Service: ভাগ করা কাজ","A service holds data or work that many components need. inject gives you the same object everywhere.","অনেক component-এর দরকারি data বা কাজ service-এ থাকে। inject সব জায়গায় একই object দেয়।","One kitchen for all tables in a restaurant.","Restaurant-এর সব টেবিলের জন্য এক রান্নাঘর।",r`import { Component, Injectable, computed, inject, signal } from "@angular/core";

@Injectable({ providedIn: "root" }) // one for the whole app
export class Basket {
  private items = signal<string[]>([]);
  readonly list = this.items.asReadonly(); // others can look, not change
  readonly count = computed(() => this.items().length);

  add(name: string) {
    this.items.update((x) => [...x, name]);
  }
}

@Component({ selector: "top-bar", template: \`<p>Basket: <b>{{ basket.count() }}</b></p>\` })
export class TopBar {
  basket = inject(Basket);
}

@Component({
  selector: "app-root",
  imports: [TopBar],
  template: \`
    <top-bar />
    <button (click)="basket.add('Tea')">Tea</button>
    <button (click)="basket.add('Cake')">Cake</button>
    <p>{{ basket.list().join(", ") || "nothing yet" }}</p>
  \`,
})
export class App {
  basket = inject(Basket);
}`,"Making the service with new Basket(). You get a second basket that nobody shares.","new Basket() দিয়ে বানানো। তখন আলাদা একটি basket হয়, কেউ ভাগ করে না।","Is this like something in ASP.NET Core?","ASP.NET Core-এর কোন জিনিসের মতো?","Yes, dependency injection. providedIn: 'root' is like AddSingleton.","হ্যাঁ, dependency injection। providedIn: 'root' হলো AddSingleton-এর মতো।",ng(160,{note:["Angular 22 also has a shorter form, @Service(). You will see @Injectable in most projects.","Angular 22-এ ছোট রূপ @Service()-ও আছে। বেশির ভাগ project-এ @Injectable দেখবেন।"]})],
["Pages: the router · Page: router","The router shows a component for each address, without loading the whole page again. :id is a changing part.","Router প্রতিটি ঠিকানায় একটি component দেখায়, পুরো page আবার load না করে। :id হলো বদলানো অংশ।","A TV: the box stays, only the channel changes.","TV: বাক্স একই, শুধু channel বদলায়।",r`import { ApplicationConfig, Component, computed, input } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet, provideRouter, withComponentInputBinding } from "@angular/router";

const names: Record<string, string> = { "1": "Tea", "2": "Cake" };

@Component({ template: \`<h3>Welcome</h3>\` })
export class Home {}

@Component({ template: \`<h3>{{ name() }}</h3><p>Item number {{ id() }}</p>\` })
export class Item {
  id = input.required<string>(); // comes from the address
  name = computed(() => names[this.id()] ?? "Not on the menu");
}

@Component({
  selector: "app-root",
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  styles: \`a { margin-right: 12px; } .on { font-weight: bold; }\`,
  template: \`
    <nav>
      <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">Home</a>
      <a routerLink="/item/1" routerLinkActive="on">Tea</a>
      <a routerLink="/item/2" routerLinkActive="on">Cake</a>
      <a routerLink="/item/9" routerLinkActive="on">Item 9</a>
    </nav>
    <router-outlet />
  \`,
})
export class App {}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      [
        { path: "", component: Home },
        { path: "item/:id", component: Item },
        { path: "**", redirectTo: "" }, // every other address
      ],
      withComponentInputBinding(),
    ),
  ],
};`,"Using <a href>. It loads the full app again. Use routerLink.","<a href> ব্যবহার। পুরো app আবার load হয়। routerLink দিন।","Where must the ** route stand?",'"**" route কোথায় থাকবে?',"Last, because the first match wins.","সবার শেষে, কারণ প্রথম মিলটাই জেতে।",ng(160)],
["Get data: httpResource · Data আনা: httpResource","httpResource asks a server and gives you signals: value, isLoading and error. When its input changes, it asks again.","httpResource server থেকে data এনে signal দেয়: value, isLoading, error। Input বদলালে আবার আনে।","A helper who runs to the shop again each time you change the list.","আপনি তালিকা বদলালেই যে সহকারী আবার দোকানে যান।",r`import { httpResource } from "@angular/common/http";
import { Component, signal } from "@angular/core";

type Item = { id: number; name: string; price: number };
// These addresses hold their own answer. A real app writes "/api/items?kind=..."
const addresses = {
  drinks: 'data:application/json,[{"id":1,"name":"Tea","price":20},{"id":2,"name":"Coffee","price":80}]',
  food: 'data:application/json,[{"id":3,"name":"Cake","price":50}]',
  broken: "data:application/json,oops",
};

@Component({
  selector: "app-root",
  template: \`
    @for (k of kinds; track k) {
      <button [disabled]="k === kind()" (click)="kind.set(k)">{{ k }}</button>
    }
    @if (items.isLoading()) {
      <p>Loading...</p>
    } @else if (items.error()) {
      <p role="alert">Could not load. <button (click)="items.reload()">Try again</button></p>
    } @else {
      <ul>
        @for (i of items.value(); track i.id) {
          <li>{{ i.name }}: {{ i.price }} taka</li>
        }
      </ul>
    }
  \`,
})
export class App {
  kinds = ["drinks", "food", "broken"] as const;
  kind = signal<(typeof this.kinds)[number]>("drinks");
  items = httpResource<Item[]>(() => addresses[this.kind()]);
}`,"Reading value() when there is an error. It throws. Check error() first.","Error থাকা অবস্থায় value() পড়া। তা error ছোড়ে। আগে error() দেখুন।","You want to save an order. httpResource or HttpClient?","Order রাখতে চান। httpResource না HttpClient?","HttpClient with post. httpResource is for reading.","HttpClient দিয়ে post। httpResource শুধু পড়ার জন্য।",ng(170)],
["Forms with signals · Signal দিয়ে form","The form model is a signal. form() adds the rules. [formField] joins an input to its field.","Form-এর data হলো একটি signal। form() নিয়ম যোগ করে। [formField] input-কে field-এর সাথে জোড়ে।","A form with a clerk beside it who says at once what is missing.","Form-এর পাশে একজন কর্মী, কী বাকি সাথে সাথে বলেন।",r`import { Component, signal } from "@angular/core";
import { FormField, form, min, max, pattern, required } from "@angular/forms/signals";

@Component({
  selector: "app-root",
  imports: [FormField],
  template: \`
    <form (submit)="send($event)">
      <p>
        <label>Phone <input [formField]="f.phone" /></label>
        @if (f.phone().touched() && f.phone().invalid()) {
          <br /><small role="alert">{{ f.phone().errors()[0].message }}</small>
        }
      </p>
      <p>
        <label>Cups <input type="number" [formField]="f.cups" /></label>
        @if (f.cups().invalid()) {
          <br /><small role="alert">{{ f.cups().errors()[0].message }}</small>
        }
      </p>
      <button [disabled]="f().invalid()">Order</button>
    </form>
    <p>{{ message() }}</p>
  \`,
})
export class App {
  order = signal({ phone: "", cups: 1 });
  f = form(this.order, (o) => {
    required(o.phone, { message: "We need your phone number" });
    pattern(o.phone, /^01\d{9}$/, { message: "Write 11 digits, starting with 01" });
    min(o.cups, 1, { message: "At least 1 cup" });
    max(o.cups, 20, { message: "At most 20 cups" });
  });
  message = signal("");

  send(event: Event) {
    event.preventDefault();
    this.message.set(\`$\{this.order().cups} cups for $\{this.order().phone}\`);
  }
}`,"Showing red errors before the user has typed. Wait for touched().","User লেখার আগেই লাল error দেখানো। touched()-এর অপেক্ষা করুন।","The browser checked the form. Must the .NET API check again?","Browser form যাচাই করেছে। .NET API কি আবার করবে?","Yes, always. Anyone can call the API without your form.","হ্যাঁ, সব সময়। যে কেউ form ছাড়াই API ডাকতে পারে।",ng(250)],
["Pipes: show values nicely · Pipe: মান সুন্দর করে দেখানো","A pipe changes only how a value looks: money, dates, big letters. You can write your own.","Pipe শুধু মান দেখার ধরন বদলায়: টাকা, তারিখ, বড় অক্ষর। নিজেও বানাতে পারেন।","Glasses: the thing stays the same, you see it better.","চশমা: জিনিস একই, দেখা যায় ভালো।",r`import { DatePipe, DecimalPipe, UpperCasePipe } from "@angular/common";
import { Component, Pipe, PipeTransform } from "@angular/core";

@Pipe({ name: "taka" })
export class TakaPipe implements PipeTransform {
  transform(amount: number): string {
    return amount.toLocaleString("en-IN") + " taka"; // 12,50,000
  }
}

@Component({
  selector: "app-root",
  imports: [DatePipe, DecimalPipe, UpperCasePipe, TakaPipe],
  template: \`
    <ul>
      <li>{{ name | uppercase }}</li>
      <li>{{ day | date: "d MMMM y" }}</li>
      <li>{{ rate | number: "1.2-2" }}%</li>
      <li>{{ loan | taka }}</li>
    </ul>
  \`,
})
export class App {
  name = "asha";
  day = "2026-12-23";
  rate = 11.5;
  loan = 1250000;
}`,"Doing heavy work in a pipe, such as sorting 10,000 rows. Use computed.","Pipe-এ ভারী কাজ, যেমন ১০,০০০ সারি sort। computed নিন।","Does the pipe change loan?","Pipe কি loan বদলায়?","No. Only what you see.","না। শুধু যা দেখেন তা।",ng(140)],
["effect and cleaning up · effect ও পরিষ্কার করা","effect runs when a signal it reads has changed. Use it for things outside the page data, such as saving or a timer. Clean up when the component goes away.","effect যে signal পড়ে তা বদলালে চলে। Page-এর data-র বাইরের কাজে লাগে, যেমন save বা timer। Component চলে গেলে পরিষ্কার করুন।","A night guard who writes in his book whenever a door opens.","দরজা খুললেই যে পাহারাদার খাতায় লেখেন।",r`import { Component, DestroyRef, effect, inject, signal } from "@angular/core";

@Component({ selector: "my-clock", template: \`<p>Open for {{ seconds() }} seconds</p>\` })
export class Clock {
  seconds = signal(0);
  constructor() {
    const timer = setInterval(() => this.seconds.update((s) => s + 1), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer)); // stop it
  }
}

@Component({
  selector: "app-root",
  imports: [Clock],
  template: \`
    <label>Note <input [value]="note()" (input)="note.set(box.value)" #box /></label>
    <p>Saved: {{ saved() }} times</p>
    <button (click)="show.set(!show())">{{ show() ? "Hide" : "Show" }} clock</button>
    @if (show()) {
      <my-clock />
    }
  \`,
})
export class App {
  note = signal(localStorage.getItem("note") ?? "");
  saved = signal(0);
  show = signal(true);

  constructor() {
    effect(() => {
      localStorage.setItem("note", this.note()); // runs again when note changes
      this.saved.update((n) => n + 1);
    });
  }
}`,"Using effect to count one signal from another. That is a job for computed.","এক signal থেকে আরেকটি হিসাব করতে effect। এটি computed-এর কাজ।","What happens without clearInterval?","clearInterval না দিলে কী হয়?","The timer runs on after the clock is gone. After many visits the page is slow.","Clock চলে গেলেও timer চলে। অনেকবার হলে page ধীর হয়।",ng(200)],
  ],
  adv: [
["Reactive forms, used in most jobs · Reactive form, চাকরিতে বেশি","Older and very common. You build the form in the class with groups, controls and validators.","পুরোনো ও খুব প্রচলিত। Class-এর ভেতরে group, control ও validator দিয়ে form বানান।","The form's plan is drawn in the office, and the page only shows it.","Form-এর নকশা অফিসে আঁকা, page শুধু দেখায়।",r`import { Component, inject, signal } from "@angular/core";
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from "@angular/forms";

function samePin(group: AbstractControl): ValidationErrors | null {
  return group.get("pin")?.value === group.get("again")?.value ? null : { different: true };
}

@Component({
  selector: "app-root",
  imports: [ReactiveFormsModule],
  template: \`
    <form [formGroup]="form" (ngSubmit)="send()">
      <p><label>Name <input formControlName="name" /></label></p>
      <p><label>New PIN <input type="password" formControlName="pin" /></label></p>
      <p><label>Again <input type="password" formControlName="again" /></label></p>
      @if (form.touched && form.hasError("different")) {
        <p role="alert">The two PINs are not the same.</p>
      }
      <button [disabled]="form.invalid">Save</button>
    </form>
    <p>{{ message() }}</p>
  \`,
})
export class App {
  private build = inject(FormBuilder).nonNullable;
  form = this.build.group(
    {
      name: ["", Validators.required],
      pin: ["", [Validators.required, Validators.pattern(/^\d{4}$/)]],
      again: ["", Validators.required],
    },
    { validators: samePin },
  );
  message = signal("");

  send() {
    this.message.set("Saved for " + this.form.getRawValue().name);
    this.form.reset();
  }
}`,"Forgetting ReactiveFormsModule in imports. The error is: Can't bind to 'formGroup'.","imports-এ ReactiveFormsModule না দেওয়া। Error আসে: Can't bind to 'formGroup'।","A new project starts today. Which forms?","আজ নতুন project শুরু। কোন form?","Signal forms. Learn reactive forms too, because old projects use them.","Signal form। Reactive form-ও শিখুন, পুরোনো project-এ আছে।",ng(300)],
["Search while typing: RxJS · লিখতে লিখতে খোঁজা: RxJS","RxJS handles things that come over time. debounceTime waits until the user stops. switchMap drops the old request when a new one starts.","RxJS সময়ের সাথে আসা জিনিস সামলায়। debounceTime user থামা পর্যন্ত অপেক্ষা করে। switchMap নতুন request এলে পুরোনোটি বাদ দেয়।","A lift that waits a moment for more people before it closes the door.","দরজা বন্ধের আগে একটু অপেক্ষা করা lift।",r`import { Component, signal } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { debounceTime, delay, distinctUntilChanged, map, of, switchMap, tap } from "rxjs";

const cities = ["Dhaka", "Dinajpur", "Khulna", "Kushtia", "Sylhet", "Rajshahi"];

@Component({
  selector: "app-root",
  template: \`
    <input aria-label="City" placeholder="Try: d, k" [value]="word()" (input)="word.set(box.value)" #box />
    <p>Typed {{ word().length }} letters, asked the server {{ asked() }} times</p>
    <ul>
      @for (c of found(); track c) {
        <li>{{ c }}</li>
      }
    </ul>
  \`,
})
export class App {
  word = signal("");
  asked = signal(0);

  found = toSignal(
    toObservable(this.word).pipe(
      map((w) => w.trim().toLowerCase()),
      debounceTime(300),
      distinctUntilChanged(),
      tap((w) => w && this.asked.update((n) => n + 1)),
      switchMap((w) => (w ? this.search(w) : of([]))),
    ),
    { initialValue: [] as string[] },
  );

  private search(w: string) {
    // stands in for http.get("/api/cities?q=" + w)
    return of(cities.filter((c) => c.toLowerCase().startsWith(w))).pipe(delay(200));
  }
}`,"Using mergeMap here. A slow old answer can come last and replace the right one.","এখানে mergeMap নেওয়া। পুরোনো ধীর উত্তর শেষে এসে ঠিকটিকে সরিয়ে দিতে পারে।","A user clicks 'Pay' twice. Which map ignores the second click?","User 'Pay' দুবার চাপলেন। কোন map দ্বিতীয়টি এড়ায়?","exhaustMap. The server must also check a key.","exhaustMap। Server-কেও key যাচাই করতে হবে।",ng(190)],
["Login guard and lazy pages · Login guard ও lazy page","A guard decides if a page may open. loadComponent loads the code of a page only when someone goes there.","Guard ঠিক করে page খুলবে কি না। loadComponent কেউ গেলে তবেই সেই page-এর code আনে।","A guard at the door, and a room whose light goes on only when you enter.","দরজায় দারোয়ান, আর এমন ঘর যেখানে ঢুকলে তবেই আলো জ্বলে।",r`import { ApplicationConfig, Component, Injectable, inject, signal } from "@angular/core";
import { CanActivateFn, Router, RouterLink, RouterOutlet, provideRouter } from "@angular/router";

@Injectable({ providedIn: "root" })
export class Login {
  user = signal<string | null>(null);
}

const mustLogin: CanActivateFn = () =>
  inject(Login).user() !== null || inject(Router).createUrlTree(["/login"]);

@Component({ template: \`<h3>Everyone can see this</h3>\` })
export class Home {}

@Component({ template: \`<h3>Please log in</h3><button (click)="go()">Log in as Asha</button>\` })
export class LoginPage {
  private login = inject(Login);
  private router = inject(Router);
  go() {
    this.login.user.set("Asha");
    this.router.navigateByUrl("/account");
  }
}

@Component({ template: \`<h3>Balance of {{ login.user() }}: 5000 taka</h3>\` })
export class Account {
  login = inject(Login);
}

@Component({
  selector: "app-root",
  imports: [RouterLink, RouterOutlet],
  template: \`<a routerLink="/">Home</a> <a routerLink="/account">Account</a> <router-outlet />\`,
})
export class App {}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([
      { path: "", component: Home },
      { path: "login", component: LoginPage },
      {
        path: "account",
        canActivate: [mustLogin],
        // in a project: loadComponent: () => import("./account").then((m) => m.Account)
        loadComponent: () => Promise.resolve(Account),
      },
    ]),
  ],
};`,"Believing a guard protects data. It only hides a page. The API must check every request.","Guard data রক্ষা করে ভাবা। এটি শুধু page লুকায়। API-কে প্রতি request যাচাই করতে হবে।","What does the guard return when you are not logged in?","Login না থাকলে guard কী ফেরত দেয়?","A UrlTree, which sends you to /login.","একটি UrlTree, যা /login-এ পাঠায়।",ng(140)],
["Interceptor: every request passes · Interceptor: সব request পার হয়","An interceptor is middleware in the browser. It can add a token to each request and handle errors in one place.","Interceptor হলো browser-এর middleware। প্রতি request-এ token যোগ করে, error এক জায়গায় সামলায়।","The mail room: each letter gets a stamp before it leaves.","ডাক ঘর: প্রতি চিঠি বের হওয়ার আগে সিল পায়।",r`import { HttpClient, HttpInterceptorFn, HttpResponse, provideHttpClient, withInterceptors } from "@angular/common/http";
import { ApplicationConfig, Component, Injectable, inject, signal } from "@angular/core";
import { catchError, of, throwError } from "rxjs";
import { HttpErrorResponse } from "@angular/common/http";

@Injectable({ providedIn: "root" })
export class Session {
  token = signal<string | null>(null);
  message = signal("");
}

const addToken: HttpInterceptorFn = (request, next) => {
  const session = inject(Session);
  const token = session.token();
  const mine = request.url.startsWith("/api/"); // never send the token to another site
  return next(mine && token ? request.clone({ setHeaders: { Authorization: "Bearer " + token } }) : request).pipe(
    catchError((error) => {
      session.message.set(error.status === 401 ? "Please log in" : "Try again later");
      return throwError(() => error);
    }),
  );
};

// stands in for the .NET API in this lesson
const fakeApi: HttpInterceptorFn = (request) =>
  request.headers.has("Authorization")
    ? of(new HttpResponse({ status: 200, body: { taka: 5000 } }))
    : throwError(() => new HttpErrorResponse({ status: 401, url: request.url }));

@Component({
  selector: "app-root",
  template: \`
    <button (click)="load()">Load balance</button>
    <button (click)="session.token.set('test-token')">Log in</button>
    <p>{{ balance() ? balance() + " taka" : session.message() }}</p>
  \`,
})
export class App {
  session = inject(Session);
  private http = inject(HttpClient);
  balance = signal(0);

  load() {
    this.http.get<{ taka: number }>("/api/balance").subscribe({
      next: (b) => this.balance.set(b.taka),
      error: () => this.balance.set(0),
    });
  }
}

export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient(withInterceptors([addToken, fakeApi]))],
};`,"Adding the token to every address. A request to another site then gives your token away.","সব ঠিকানায় token যোগ করা। অন্য site-এর request-এ তখন আপনার token চলে যায়।","Why clone the request?","Request clone কেন?","A request cannot be changed. You make a copy with the new header.","Request বদলানো যায় না। নতুন header-সহ copy বানান।",ng(110)],
["Load later: @defer · পরে আনা: @defer","@defer loads a heavy part only when it is needed: when it comes into view, after a click or when the browser is free.","@defer ভারী অংশ দরকার হলে তবেই আনে: চোখের সামনে এলে, click করলে বা browser ফাঁকা থাকলে।","A shop that brings the big sofa from the store only when you ask.","দোকান বড় sofa গুদাম থেকে তখনই আনে, যখন আপনি চান।",r`import { Component } from "@angular/core";

@Component({ selector: "big-chart", template: \`<p>📊 The big chart is here now.</p>\` })
export class BigChart {}

@Component({
  selector: "app-root",
  imports: [BigChart],
  template: \`
    <p>Sales this month: 3100 taka</p>
    <button #more>Show the chart</button>

    @defer (on interaction(more)) {
      <big-chart />
    } @placeholder {
      <p>The chart is not loaded yet.</p>
    } @loading (minimum 500ms) {
      <p>Loading the chart...</p>
    } @error {
      <p>Could not load it.</p>
    }
  \`,
})
export class App {}

// other choices:  on viewport   on idle   on timer(3s)   when total() > 100`,"Deferring the first thing on the page. The user then sees it jump.","Page-এর প্রথম জিনিসই defer করা। User তখন লাফিয়ে আসতে দেখেন।","Which choice fits comments at the bottom of a page?","Page-এর নিচের comment-এ কোনটি?","on viewport","on viewport",ng(150)],
["Your own box and directive · নিজের বাক্স ও directive","<ng-content> lets others put things inside your component. A directive adds behaviour to a normal tag.","<ng-content> দিয়ে অন্যরা আপনার component-এর ভেতরে জিনিস রাখে। Directive সাধারণ tag-এ নতুন আচরণ দেয়।","A gift box with a ribbon: the box is yours, the gift is theirs.","ফিতা দেওয়া উপহারের বাক্স: বাক্স আপনার, উপহার তাঁদের।",r`import { Component, Directive, ElementRef, inject, input, signal } from "@angular/core";

@Component({
  selector: "fold-box",
  template: \`
    <div class="card">
      <button (click)="open.set(!open())" [attr.aria-expanded]="open()">{{ title() }}</button>
      @if (open()) {
        <div><ng-content /></div>
      }
    </div>
  \`,
})
export class FoldBox {
  title = input.required<string>();
  open = signal(false);
}

@Directive({
  selector: "input[digitsOnly]",
  host: { inputmode: "numeric", "(input)": "clean()" },
})
export class DigitsOnly {
  private box: HTMLInputElement = inject(ElementRef).nativeElement;
  clean() {
    this.box.value = this.box.value.replace(/\D/g, "");
  }
}

@Component({
  selector: "app-root",
  imports: [FoldBox, DigitsOnly],
  template: \`
    <fold-box title="How do I block my card?"><p>Call us at once, day or night.</p></fold-box>
    <fold-box title="What is the fee?"><p>460 taka a year.</p></fold-box>
    <label>Account number <input digitsOnly placeholder="letters are removed" /></label>
  \`,
})
export class App {}`,"Making a new component for each small colour change. Use an input or a CSS class.","প্রতি ছোট রঙের বদলে নতুন component। Input বা CSS class নিন।","Component or directive: 'every button gets a sound'?","Component না directive: 'সব button-এ শব্দ হবে'?","Directive. It adds something and has no template.","Directive। কিছু যোগ করে, নিজের template নেই।",ng(250)],
  ],
  job: [
["Join Angular and a .NET API · Angular ও .NET API জোড়া","While you build, a proxy sends /api to your .NET app, so there is no CORS trouble. When you publish, both can live on one site.","বানানোর সময় proxy /api-কে .NET app-এ পাঠায়, তাই CORS-এর ঝামেলা নেই। Publish-এ দুটি এক site-এ থাকতে পারে।","One door for the visitors, two rooms behind it.","দর্শকের জন্য এক দরজা, পেছনে দুই ঘর।",r`// proxy.conf.json, then: ng serve --proxy-config proxy.conf.json
// { "/api": { "target": "https://localhost:7001", "secure": false } }

// src/app/accounts.ts
import { HttpClient, httpResource } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";

export interface Account { id: number; owner: string; balance: number }
export interface Transfer { from: number; to: number; amount: number }

@Injectable({ providedIn: "root" })
export class Accounts {
  private http = inject(HttpClient);
  readonly all = httpResource<Account[]>(() => "/api/accounts", { defaultValue: [] });

  send(transfer: Transfer) {
    return this.http.post<{ status: string }>("/api/transfers", transfer, {
      headers: { "Idempotency-Key": crypto.randomUUID() }, // the same money is not sent twice
    });
  }
}

/* Program.cs: one site for both
app.UseStaticFiles();                       // the files of ng build are in wwwroot
app.MapControllers();
app.MapFallbackToFile("index.html");        // /account/7 opens the Angular app
*/`,"Writing https://localhost:7001 in every service. It breaks when you publish. Use /api.","প্রতি service-এ https://localhost:7001 লেখা। Publish করলে ভাঙে। /api লিখুন।","JSON from .NET has 'balance', the C# class has 'Balance'. Is it a problem?",".NET-এর JSON-এ 'balance', C# class-এ 'Balance'। সমস্যা কি?","No. ASP.NET Core changes the first letter for JSON.","না। ASP.NET Core JSON-এ প্রথম অক্ষর ছোট করে।",{lang:"angular"}],
["Test with Vitest · Vitest দিয়ে test","New projects use Vitest. Make the component, click like a user, wait, and look at the text.","নতুন project-এ Vitest চলে। Component বানান, user-এর মতো click করুন, অপেক্ষা করুন, লেখা দেখুন।","A taster: he does not ask how you cooked, he eats.","স্বাদ পরীক্ষক: কীভাবে রাঁধলেন জিজ্ঞেস করেন না, খেয়ে দেখেন।",r`// src/app/app.spec.ts, for the cups counter from the Signals lesson. Run it with: ng test
import { TestBed } from "@angular/core/testing";
import { App } from "./app";

describe("cups counter", () => {
  async function open() {
    const page = TestBed.createComponent(App);
    await page.whenStable();
    const html = page.nativeElement as HTMLElement;
    const button = (name: string) =>
      [...html.querySelectorAll("button")].find((b) => b.textContent?.trim() === name)!;
    return { page, html, button };
  }

  it("counts the price", async () => {
    const { page, html, button } = await open();
    button("More").click();
    await page.whenStable();
    expect(html.textContent).toContain("2 cups = 40 taka");
  });

  it("cannot go below one cup", async () => {
    const { button } = await open();
    expect(button("Less").disabled).toBe(true);
  });
});`,"Reading the page right after a click. Wait with whenStable first.","Click-এর সাথে সাথে page পড়া। আগে whenStable দিয়ে অপেক্ষা করুন।","A component calls the API. How do you test it without a server?","Component API ডাকে। Server ছাড়া কীভাবে test করবেন?","provideHttpClientTesting gives fake answers.","provideHttpClientTesting নকল উত্তর দেয়।",{lang:"angular"}],
["Full project: send money · পুরো project: টাকা পাঠানো","This joins it all: a service with the data, a form with rules, a confirm step and a list.","সব একসাথে: data-সহ service, নিয়ম-সহ form, নিশ্চিত করার ধাপ ও তালিকা।","All the small streams meet in one river.","সব ছোট খাল এক নদীতে মেলে।",r`import { Component, Injectable, computed, inject, signal } from "@angular/core";
import { FormField, form, max, min, required } from "@angular/forms/signals";

type Entry = { id: number; to: string; amount: number };

@Injectable({ providedIn: "root" })
export class Bank {
  private entries = signal<Entry[]>([]);
  readonly history = this.entries.asReadonly();
  readonly balance = computed(() => 5000 - this.entries().reduce((sum, e) => sum + e.amount, 0));

  send(to: string, amount: number) {
    if (amount <= 0 || amount > this.balance()) throw new Error("Not enough balance");
    this.entries.update((list) => [{ id: list.length + 1, to, amount }, ...list]);
  }
}

@Component({
  selector: "app-root",
  imports: [FormField],
  template: \`
    <h3>Balance: {{ bank.balance() }} taka</h3>
    @if (!asking()) {
      <form (submit)="$event.preventDefault(); asking.set(true)">
        <p><label>To <input [formField]="f.to" /></label></p>
        <p><label>Taka <input type="number" [formField]="f.amount" /></label></p>
        @for (e of f.amount().errors(); track e.kind) {
          <p role="alert">{{ e.message }}</p>
        }
        <button [disabled]="f().invalid()">Next</button>
      </form>
    } @else {
      <p>Send <b>{{ data().amount }} taka</b> to <b>{{ data().to }}</b>?</p>
      <button (click)="yes()">Yes, send</button>
      <button (click)="asking.set(false)">Go back</button>
    }
    <ul>
      @for (h of bank.history(); track h.id) {
        <li>{{ h.to }}: {{ h.amount }} taka</li>
      } @empty {
        <li>No transfers yet.</li>
      }
    </ul>
  \`,
})
export class App {
  bank = inject(Bank);
  data = signal({ to: "", amount: 100 });
  asking = signal(false);
  f = form(this.data, (d) => {
    required(d.to);
    min(d.amount, 1, { message: "At least 1 taka" });
    max(d.amount, () => this.bank.balance(), { message: "Not enough balance" });
  });

  yes() {
    this.bank.send(this.data().to, this.data().amount);
    this.data.set({ to: "", amount: 100 });
    this.asking.set(false);
  }
}`,"Trusting the balance in the browser. The server must check it again inside a transaction.","Browser-এর balance-এ ভরসা। Server-কে transaction-এর ভেতরে আবার যাচাই করতে হবে।","What would you add for a real bank?","আসল bank-এর জন্য কী যোগ করবেন?","Login, an OTP, an idempotency key, and the real API.","Login, OTP, idempotency key ও আসল API।",ng(330)],
["Publish on Nginx or IIS · Nginx বা IIS-এ publish","ng build makes plain files. The server must send index.html for every unknown address, or a refresh gives 404.","ng build সাধারণ file বানায়। অচেনা ঠিকানায় server-কে index.html দিতে হয়, নইলে refresh করলে 404।","A receptionist who sends every guest to the same guide, and the guide knows the rooms.","Reception সব অতিথিকে এক guide-এর কাছে পাঠায়, guide ঘর চেনেন।",r`ng build                       # files: dist/tea-shop/browser

# Nginx: copy them to /var/www/tea-shop
#   server {
#       listen 80;
#       server_name shop.example;
#       root /var/www/tea-shop;
#       location / { try_files $uri $uri/ /index.html; }
#       location = /index.html { add_header Cache-Control "no-cache"; }
#       location /api/ { proxy_pass http://127.0.0.1:5000; }
#   }

# IIS: install URL Rewrite, copy the files, and add this web.config
#   <configuration><system.webServer><rewrite><rules>
#     <rule name="Angular" stopProcessing="true">
#       <match url=".*" />
#       <conditions logicalGrouping="MatchAll">
#         <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
#         <add input="{REQUEST_URI}" pattern="^/api/" negate="true" />
#       </conditions>
#       <action type="Rewrite" url="/index.html" />
#     </rule>
#   </rules></rewrite></system.webServer></configuration>

# the app lives in a folder such as /shop ?
ng build --base-href /shop/`,"Letting browsers keep index.html for a long time. People then see the old version after a release.","Browser-কে index.html অনেক দিন রাখতে দেওয়া। Release-এর পরেও মানুষ পুরোনোটা দেখেন।","The site opens, but refresh on /account/7 gives 404. Why?","Site খোলে, কিন্তু /account/7-এ refresh দিলে 404। কেন?","The server looks for a file with that name. The rewrite rule is missing.","Server ওই নামের file খোঁজে। Rewrite নিয়ম নেই।",{lang:"bash"}],
["Old and new Angular, and React · পুরোনো ও নতুন Angular, এবং React","Many offices still have older Angular code. Learn to read both. You can move step by step with ng update.","অনেক অফিসে এখনো পুরোনো Angular code আছে। দুটিই পড়তে শিখুন। ng update দিয়ে ধাপে ধাপে এগোনো যায়।","Reading your grandfather's handwriting and your own.","দাদার হাতের লেখা ও নিজের লেখা, দুটিই পড়া।",r`Old code you will see               New way
@NgModule with declarations        imports inside each component
*ngIf  *ngFor  [ngSwitch]          @if  @for  @switch
@Input()  @Output()                input()  output()
constructor(private http: ...)     inject(HttpClient)
BehaviorSubject for shared data    signal in a service
zone.js                            no zone.js, signals tell the page
Karma and Jasmine                  Vitest

                Angular                       React
What it is      a full kit                    a library, you add the rest
Language        TypeScript, HTML templates    TypeScript, JSX
Forms, router   included                      choose a package
Teams           one common way, big teams     more freedom, more choices
In Bangladesh   often banks and offices       often startups and agencies`,"Learning both at the same time. Take one, build two projects, then look at the other.","একসাথে দুটি শেখা। একটি নিন, দুটি project বানান, তারপর অন্যটি দেখুন।","Which one for you?","আপনার জন্য কোনটি?","Look at ten job posts you want. The word that comes up most is your answer.","পছন্দের দশটি job post দেখুন। যে শব্দ বেশি আসে সেটিই উত্তর।",{lang:"text",note:["The last line of the table is a general impression, not a count. Check the job posts yourself.","টেবিলের শেষ লাইন সাধারণ ধারণা, গোনা হিসাব নয়। Job post নিজে দেখে নিন।"]}],
["Angular interview practice · Angular interview অনুশীলন","Give a short answer and a small example from your own project.","ছোট উত্তর দিন, সাথে নিজের project-এর ছোট উদাহরণ।","Talk about a trip you really made.","যে ভ্রমণ সত্যিই করেছেন তার গল্প বলুন।",r`1. What is a component?
   A class with a template and its own tag.
2. Signal or computed?
   A signal you set yourself. A computed value follows from others.
3. How do parent and child talk?
   input() down, output() up, or a shared service.
4. What is dependency injection?
   Angular makes the object and gives it to you with inject().
5. Observable or signal?
   Signal: a value now. Observable: things that come over time.
6. switchMap, mergeMap, concatMap, exhaustMap?
   newest only, all together, one after another, ignore new ones while busy.
7. What does an interceptor do?
   It sees every HTTP request: add a token, handle errors.
8. How do you make the first load faster?
   Lazy routes, @defer, small images, fewer packages.`,"Saying 'two-way binding' for every question about data.","Data-র সব প্রশ্নে 'two-way binding' বলা।","A page is slow with 5000 rows. What do you try?","৫০০০ সারিতে page ধীর। কী করবেন?","Show pages of 50, use track with the id, and let the server do the search.","৫০টি করে দেখান, track-এ id দিন, খোঁজা server-এ করুন।",{lang:"text"}],
  ],
};
